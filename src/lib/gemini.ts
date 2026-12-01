import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { versionedImageUrl } from "@/lib/serializers";
import type {
  AiBuilderItemDTO,
  AiComboResultDTO,
  MenuItemDTO,
  SelectedModifierSnapshot,
} from "@/types/domain";

const DEFAULT_MODEL = "gemini-3.1-flash-lite";

export class GeminiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

function getGeminiClient(): { ai: GoogleGenAI; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!apiKey) {
    throw new GeminiConfigError(
      "Переменная окружения GEMINI_API_KEY не задана на сервере."
    );
  }
  const model =
    process.env.GEMINI_MODEL?.trim().replace(/^["']|["']$/g, "") ||
    DEFAULT_MODEL;
  return { ai: new GoogleGenAI({ apiKey }), model };
}

function isTransientError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("high demand")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithRetry(
  ai: GoogleGenAI,
  model: string,
  params: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">
) {
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await ai.models.generateContent({
        ...params,
        model,
      });
    } catch (error) {
      lastError = error;
      if (!isTransientError(error) || attempt === maxAttempts) {
        throw error;
      }
      await sleep(900 * attempt);
    }
  }

  throw lastError;
}

const geminiSelectionItemSchema = z.object({
  menuItemId: z.string().min(1),
  modifierOptionIds: z.array(z.string()).default([]),
  quantity: z.number().int().min(1).max(4).default(1),
  reason: z.string().min(1).max(200),
});

const geminiComboResponseSchema = z.object({
  comboTitle: z.string().min(2).max(120),
  chefPitch: z.string().min(5).max(320),
  items: z.array(geminiSelectionItemSchema).min(1).max(5),
});

export interface AiBuilderInput {
  mood: "hearty" | "quick" | "spicy" | "light" | "party";
  targetCalories: number;
  macroFocus: "balanced" | "high_protein" | "max_taste";
  allergens: string[];
  budget: number;
  customPrompt?: string;
}

const MOOD_LABELS: Record<AiBuilderInput["mood"], string> = {
  hearty: "Сытный ужин на гриле",
  quick: "Быстрый перекус на ходу",
  spicy: "Острый огненный вызов",
  light: "Лёгкий баланс и свежесть",
  party: "Набор для компании",
};

const MACRO_LABELS: Record<AiBuilderInput["macroFocus"], string> = {
  balanced: "Сбалансированное КБЖУ",
  high_protein: "Максимум белка",
  max_taste: "Максимум вкуса без строгих ограничений",
};

export function filterSafeMenuItems(
  menu: MenuItemDTO[],
  allergens: string[]
): MenuItemDTO[] {
  const banned = new Set(allergens.map((a) => a.toLowerCase().trim()));
  const requireVegan = banned.has("meat");

  const individualItems = menu.filter((item) => {
    if (!item.isAvailable || item.isCombo) return false;
    const itemAllergens = item.allergens.map((a) => a.toLowerCase());
    for (const bad of banned) {
      if (itemAllergens.includes(bad)) {
        return false;
      }
    }
    if (requireVegan && !item.badges.includes("VEGAN") && item.category.slug !== "fries") {
      return false;
    }
    return true;
  });

  if (individualItems.length > 0) {
    return individualItems;
  }

  return menu.filter((item) => {
    if (!item.isAvailable) return false;
    const itemAllergens = item.allergens.map((a) => a.toLowerCase());
    for (const bad of banned) {
      if (itemAllergens.includes(bad)) {
        return false;
      }
    }
    return true;
  });
}

function buildResolvedItem(
  menuItem: MenuItemDTO,
  requestedModifierIds: string[],
  quantity: number,
  reason: string
): AiBuilderItemDTO {
  const optionLookup = new Map<
    string,
    { groupId: string; id: string; name: string; priceDelta: number; caloriesDelta: number }
  >();

  for (const group of menuItem.modifierGroups) {
    for (const opt of group.options) {
      optionLookup.set(opt.id, {
        groupId: group.id,
        id: opt.id,
        name: opt.name,
        priceDelta: opt.priceDelta,
        caloriesDelta: opt.caloriesDelta,
      });
    }
  }

  const chosenByGroup = new Map<string, string[]>();
  for (const reqId of requestedModifierIds) {
    const found = optionLookup.get(reqId);
    if (!found) continue;
    const list = chosenByGroup.get(found.groupId) ?? [];
    list.push(found.id);
    chosenByGroup.set(found.groupId, list);
  }

  const resolvedModifiers: SelectedModifierSnapshot[] = [];

  for (const group of menuItem.modifierGroups) {
    const chosen = chosenByGroup.get(group.id) ?? [];
    if (group.type === "SINGLE") {
      const targetId =
        chosen[0] ||
        group.options.find((o) => o.isDefault)?.id ||
        (group.required ? group.options[0]?.id : undefined);
      if (targetId) {
        const opt = group.options.find((o) => o.id === targetId);
        if (opt) {
          resolvedModifiers.push({
            id: opt.id,
            name: opt.name,
            priceDelta: opt.priceDelta,
            caloriesDelta: opt.caloriesDelta,
          });
        }
      }
    } else {
      const maxCount = group.maxSelect ?? chosen.length;
      for (const optId of chosen.slice(0, maxCount)) {
        const opt = group.options.find((o) => o.id === optId);
        if (opt) {
          resolvedModifiers.push({
            id: opt.id,
            name: opt.name,
            priceDelta: opt.priceDelta,
            caloriesDelta: opt.caloriesDelta,
          });
        }
      }
    }
  }

  const priceDeltaSum = resolvedModifiers.reduce(
    (sum, m) => sum + m.priceDelta,
    0
  );
  const caloriesDeltaSum = resolvedModifiers.reduce(
    (sum, m) => sum + (m.caloriesDelta ?? 0),
    0
  );

  const unitPrice = Math.max(0, menuItem.price + priceDeltaSum);
  const unitCalories = Math.max(0, menuItem.calories + caloriesDeltaSum);

  return {
    menuItemId: menuItem.id,
    slug: menuItem.slug,
    name: menuItem.name,
    imageUrl: versionedImageUrl(menuItem.imageUrl),
    categoryName: menuItem.category.name,
    quantity,
    basePrice: menuItem.price,
    unitPrice,
    totalPrice: unitPrice * quantity,
    calories: unitCalories * quantity,
    protein: menuItem.protein * quantity,
    fat: menuItem.fat * quantity,
    carbs: menuItem.carbs * quantity,
    modifiers: resolvedModifiers,
    reason,
  };
}

export async function buildPersonalComboWithGemini(
  input: AiBuilderInput,
  fullMenu: MenuItemDTO[]
): Promise<AiComboResultDTO> {
  const safePool = filterSafeMenuItems(fullMenu, input.allergens);
  if (safePool.length === 0) {
    throw new Error(
      "По заданным ограничениям аллергенов в меню сейчас нет доступных позиций. Попробуйте ослабить фильтры."
    );
  }

  const { ai, model } = getGeminiClient();
  const safeMap = new Map(safePool.map((item) => [item.id, item]));

  const compactCatalog = safePool.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category.name,
    priceUzs: item.price,
    calories: item.calories,
    protein: item.protein,
    fat: item.fat,
    carbs: item.carbs,
    badges: item.badges,
    modifiers: item.modifierGroups.map((g) => ({
      groupName: g.name,
      type: g.type,
      options: g.options.map((o) => ({
        id: o.id,
        name: o.name,
        priceDelta: o.priceDelta,
        caloriesDelta: o.caloriesDelta,
      })),
    })),
  }));

  const prompt = `Ты — бренд-шеф крафт-фудкорта и гриль-бара EMBER YARD.
Собери для гостя идеальное персональное комбо строго из предоставленного списка доступных блюд.

Запрос гостя:
- Настроение/формат: ${MOOD_LABELS[input.mood]}
- Целевая калорийность комбо: около ${input.targetCalories} ккал
- Приоритет КБЖУ: ${MACRO_LABELS[input.macroFocus]}
- Бюджет до: ${input.budget} сум (узбекских сумов; учитывай, что на комбо из 2+ блюд действует скидка 10%)
- Исключённые аллергены (уже отфильтрованы): ${input.allergens.length ? input.allergens.join(", ") : "нет"}
- Пожелание гостя: ${input.customPrompt?.trim() || "нет дополнительных пожеланий"}

Доступные блюда и их модификаторы (JSON):
${JSON.stringify(compactCatalog)}

Правила:
1. Выбери от 2 до 4 позиций (или 1–2 если бюджет маленький и позиций в каталоге мало), обязательно используя ТОЛЬКО реальные menuItemId и реальные modifierOptionIds из списка выше.
2. Постарайся максимально точно попасть в бюджет (с учётом -10% за комбо из 2+ позиций) и целевые ккал.
3. Придумай яркое, аппетитное название комбо на русском языке (comboTitle) и короткий вдохновляющий комментарий шефа (chefPitch, 1–2 предложения).
4. Для каждой позиции в reason объясни (до 14 слов), почему она идеально подходит под запрос гостя.`;

  const response = await generateWithRetry(ai, model, {
    contents: prompt,
    config: {
      temperature: 0.35,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          comboTitle: {
            type: Type.STRING,
            description: "Яркое название персонального комбо на русском языке",
          },
          chefPitch: {
            type: Type.STRING,
            description: "Короткий питч шефа на русском (1-2 предложения)",
          },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                menuItemId: {
                  type: Type.STRING,
                  description: "Точный ID блюда из предоставленного каталога",
                },
                modifierOptionIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Массив ID выбранных модификаторов этого блюда",
                },
                quantity: {
                  type: Type.INTEGER,
                  description: "Количество (обычно 1, или 2 для компании)",
                },
                reason: {
                  type: Type.STRING,
                  description: "Почему эта позиция выбрана для гостя",
                },
              },
              required: ["menuItemId", "modifierOptionIds", "quantity", "reason"],
            },
          },
        },
        required: ["comboTitle", "chefPitch", "items"],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini 3.1 Flash-Lite вернул пустой ответ.");
  }

  const parsedJson = JSON.parse(text) as unknown;
  const validated = geminiComboResponseSchema.parse(parsedJson);

  const resolvedItems: AiBuilderItemDTO[] = [];
  const usedIds = new Set<string>();

  for (const selection of validated.items) {
    const dbItem = safeMap.get(selection.menuItemId);
    if (!dbItem || usedIds.has(dbItem.id)) continue;
    usedIds.add(dbItem.id);
    resolvedItems.push(
      buildResolvedItem(
        dbItem,
        selection.modifierOptionIds,
        Math.max(1, Math.min(3, selection.quantity)),
        selection.reason.trim()
      )
    );
  }

  // Fallback safeguard if the model returned non-matching IDs
  if (resolvedItems.length === 0) {
    const sortedByPrice = [...safePool].sort((a, b) => a.price - b.price);
    for (const candidate of sortedByPrice.slice(0, Math.min(2, sortedByPrice.length))) {
      resolvedItems.push(
        buildResolvedItem(
          candidate,
          [],
          1,
          "Подобрано из безопасных доступных позиций под ваши фильтры"
        )
      );
    }
  }

  const totalUnits = resolvedItems.reduce((sum, item) => sum + item.quantity, 0);
  const regularPrice = resolvedItems.reduce(
    (sum, item) => sum + item.totalPrice,
    0
  );
  const comboPrice =
    totalUnits >= 2 ? Math.round(regularPrice * 0.9) : regularPrice;
  const savings = Math.max(0, regularPrice - comboPrice);

  const nutritionSummary = resolvedItems.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      fat: acc.fat + item.fat,
      carbs: acc.carbs + item.carbs,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  return {
    comboTitle: validated.comboTitle.trim(),
    chefPitch: validated.chefPitch.trim(),
    items: resolvedItems,
    nutritionSummary,
    regularPrice,
    comboPrice,
    savings,
    modelUsed: model,
  };
}
