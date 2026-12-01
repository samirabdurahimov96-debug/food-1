import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { aiBuilderInputSchema } from "@/lib/validation";
import { serializeMenuItem } from "@/lib/serializers";
import { buildPersonalComboWithGemini, GeminiConfigError } from "@/lib/gemini";
import { handleApiError } from "@/lib/api-utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = aiBuilderInputSchema.parse(body);
    const currentUser = await getCurrentUser();

    const dbItems = await prisma.menuItem.findMany({
      where: { isAvailable: true },
      include: {
        category: true,
        modifierGroups: { include: { options: true } },
      },
      orderBy: { sortOrder: "asc" },
    });

    const menuDTOs = dbItems.map(serializeMenuItem);
    const combo = await buildPersonalComboWithGemini(parsed, menuDTOs);

    try {
      await prisma.aiComboLog.create({
        data: {
          userId: currentUser?.id ?? null,
          mood: parsed.mood,
          targetCalories: parsed.targetCalories,
          budget: parsed.budget,
          allergens: parsed.allergens,
          prompt: parsed.customPrompt || parsed.macroFocus,
          resultJson: combo as unknown as object,
          modelUsed: combo.modelUsed,
        },
      });
    } catch (logErr) {
      console.warn("[ai-builder] Failed to save AiComboLog:", logErr);
    }

    return NextResponse.json({ combo });
  } catch (error) {
    if (error instanceof GeminiConfigError) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return handleApiError(error, "Не удалось собрать персональное комбо");
  }
}
