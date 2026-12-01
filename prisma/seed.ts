import { PrismaClient, Role, ModifierType, DiscountType, FulfillmentType, OrderStatus, OrderSource } from "@prisma/client";
import bcrypt from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient();

interface SeedModifierOption {
  name: string;
  priceDelta: number;
  caloriesDelta: number;
  isDefault?: boolean;
}

interface SeedModifierGroup {
  name: string;
  type: ModifierType;
  required: boolean;
  maxSelect?: number;
  options: SeedModifierOption[];
}

interface SeedMenuItem {
  slug: string;
  categorySlug: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  weightGrams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  imageUrl: string;
  badges: string[];
  allergens: string[];
  isAvailable: boolean;
  isCombo: boolean;
  isUpsell: boolean;
  sortOrder: number;
  modifierGroups: SeedModifierGroup[];
}

const CATEGORIES = [
  {
    slug: "combos",
    name: "Комбо-сеты",
    description: "Выгодные наборы с гриля — идеально для ужина и компании",
    sortOrder: 1,
  },
  {
    slug: "shawarma",
    name: "Шаурма",
    description: "Сочное мясо с угля или хрустящий фалафель в авторском лаваше",
    sortOrder: 2,
  },
  {
    slug: "burgers",
    name: "Бургеры",
    description: "Двойной смэш с мраморной говядиной и булочкой бриошь",
    sortOrder: 3,
  },
  {
    slug: "hotdogs",
    name: "Хот-доги",
    description: "Копчёные колбаски на открытом огне с дижонской горчицей",
    sortOrder: 4,
  },
  {
    slug: "fries",
    name: "Картошка фри",
    description: "Хрустящий золотистый картофель с пармезаном или чеддером",
    sortOrder: 5,
  },
  {
    slug: "sauces-drinks",
    name: "Соусы и напитки",
    description: "Крафтовые напитки и фирменные соусы для яркого вкуса",
    sortOrder: 6,
  },
];

const MENU_ITEMS: SeedMenuItem[] = [
  {
    slug: "combo-fire-feast",
    categorySlug: "combos",
    name: "Комбо «Огненный Пир»",
    description:
      "Двойной горчичный смэш-бургер, шаурма с угля, трюфельный фри с пармезаном и копчёная кола со льдом. Максимум вкуса с выгодой 20%.",
    price: 89000,
    oldPrice: 112000,
    weightGrams: 980,
    calories: 1480,
    protein: 64,
    fat: 72,
    carbs: 142,
    imageUrl: "/images/dishes/combo-fire-feast.jpg",
    badges: ["COMBO", "HIT", "SPICY"],
    allergens: ["gluten", "dairy", "mustard", "spicy", "meat"],
    isAvailable: true,
    isCombo: true,
    isUpsell: false,
    sortOrder: 1,
    modifierGroups: [
      {
        name: "Острота соуса в наборе",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Фирменный горчично-дымный", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Двойной чили-халапеньо", priceDelta: 5000, caloriesDelta: 20 },
        ],
      },
      {
        name: "Дополнить комбо",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 2,
        options: [
          { name: "Экстра соус Золотая горчица", priceDelta: 7000, caloriesDelta: 110 },
          { name: "Хрустящий бекон к фри", priceDelta: 10000, caloriesDelta: 140 },
        ],
      },
    ],
  },
  {
    slug: "combo-shawarma-king",
    categorySlug: "combos",
    name: "Комбо «Король Шаурмы»",
    description:
      "Большая шаурма Эмбер на углях в хрустящем лаваше, порция картофеля фри и золотой медово-горчичный соус для макания.",
    price: 65000,
    oldPrice: 82000,
    weightGrams: 640,
    calories: 960,
    protein: 44,
    fat: 42,
    carbs: 98,
    imageUrl: "/images/dishes/combo-shawarma-king.jpg",
    badges: ["COMBO", "HIT"],
    allergens: ["gluten", "mustard", "meat"],
    isAvailable: true,
    isCombo: true,
    isUpsell: false,
    sortOrder: 2,
    modifierGroups: [
      {
        name: "Выбор лаваша",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Классический хрустящий", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Сырный гриль-лаваш", priceDelta: 5000, caloriesDelta: 65 },
        ],
      },
      {
        name: "Настройка начинки",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 3,
        options: [
          { name: "Добавить сыр чеддер", priceDelta: 7000, caloriesDelta: 110 },
          { name: "Халапеньо", priceDelta: 4000, caloriesDelta: 10 },
          { name: "Без красного лука", priceDelta: 0, caloriesDelta: -10 },
        ],
      },
    ],
  },
  {
    slug: "combo-hotdog-duo",
    categorySlug: "combos",
    name: "Комбо «Хот-Дог Дуэт»",
    description:
      "Два крафтовых хот-дога на бриоши: Берлин Гриль с дижонской горчицей и Чили-Чиз, плюс большая порция золотистого фри.",
    price: 54000,
    oldPrice: 68000,
    weightGrams: 690,
    calories: 1120,
    protein: 42,
    fat: 58,
    carbs: 106,
    imageUrl: "/images/dishes/combo-hotdog-duo.jpg",
    badges: ["COMBO", "NEW"],
    allergens: ["gluten", "dairy", "mustard", "meat"],
    isAvailable: true,
    isCombo: true,
    isUpsell: false,
    sortOrder: 3,
    modifierGroups: [
      {
        name: "Подача фри",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Морская соль и розмарин", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Пармезан и трюфельное масло", priceDelta: 7000, caloriesDelta: 90 },
        ],
      },
    ],
  },
  {
    slug: "shawarma-ember",
    categorySlug: "shawarma",
    name: "Шаурма «Эмбер Гриль»",
    description:
      "Сочное филе бедра на живых углях, хрустящий айсберг, маринованный красный лук, томаты и фирменный горчично-чесночный соус в поджаренном лаваше.",
    price: 25000,
    weightGrams: 390,
    calories: 620,
    protein: 34,
    fat: 26,
    carbs: 62,
    imageUrl: "/images/dishes/shawarma-ember.jpg",
    badges: ["HIT"],
    allergens: ["gluten", "mustard", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 4,
    modifierGroups: [
      {
        name: "Размер порции",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (390 г)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "XL Двойное мясо (510 г)", priceDelta: 10000, caloriesDelta: 240 },
        ],
      },
      {
        name: "Добавки и пожелания",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 3,
        options: [
          { name: "Сырный соус чеддер", priceDelta: 5000, caloriesDelta: 120 },
          { name: "Острый перчик халапеньо", priceDelta: 4000, caloriesDelta: 10 },
          { name: "Без лука", priceDelta: 0, caloriesDelta: -10 },
        ],
      },
    ],
  },
  {
    slug: "shawarma-falafel-vegan",
    categorySlug: "shawarma",
    name: "Шаурма «Фалафель Веган»",
    description:
      "Хрустящие нутовые шарики с кинзой, свежий авокадо, печёный болгарский перец, краснокочанная капуста и шелковистый соус тахини в цельнозерновом лаваше.",
    price: 28000,
    weightGrams: 370,
    calories: 510,
    protein: 19,
    fat: 20,
    carbs: 64,
    imageUrl: "/images/dishes/shawarma-falafel-vegan.jpg",
    badges: ["VEGAN", "NEW"],
    allergens: ["gluten", "sesame"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 5,
    modifierGroups: [
      {
        name: "Основа и размер",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт в лаваше", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой XL лаваш", priceDelta: 10000, caloriesDelta: 180 },
        ],
      },
      {
        name: "Топпинги",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 2,
        options: [
          { name: "Двойной авокадо", priceDelta: 8000, caloriesDelta: 120 },
          { name: "Двойной фалафель", priceDelta: 10000, caloriesDelta: 190 },
        ],
      },
    ],
  },
  {
    slug: "burger-mustard-smash",
    categorySlug: "burgers",
    name: "Горчичный Смэш Бургер",
    description:
      "Две котлеты из мраморной говядины с хрустящей корочкой, двойной выдержанный чеддер, карамелизованный лук, маринованные огурчики и глазурь Золотая горчица на бриоши.",
    price: 22000,
    weightGrams: 320,
    calories: 740,
    protein: 42,
    fat: 44,
    carbs: 44,
    imageUrl: "/images/dishes/burger-mustard-smash.jpg",
    badges: ["HIT"],
    allergens: ["gluten", "dairy", "mustard", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 6,
    modifierGroups: [
      {
        name: "Размер бургера",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (двойной смэш)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой (тройной мега-смэш)", priceDelta: 10000, caloriesDelta: 290 },
        ],
      },
      {
        name: "Добавить в бургер",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 3,
        options: [
          { name: "Хрустящий бекон", priceDelta: 8000, caloriesDelta: 130 },
          { name: "Дополнительный чеддер", priceDelta: 6000, caloriesDelta: 105 },
          { name: "Убрать маринованные огурцы", priceDelta: 0, caloriesDelta: -5 },
        ],
      },
    ],
  },
  {
    slug: "burger-smoke-bbq",
    categorySlug: "burgers",
    name: "Стейкхаус Смоук BBQ",
    description:
      "Толстая котлета на открытом огне, копчёный бекон, хрустящие луковые кольца, расплавленный чеддер и жгуче-дымный бурбон BBQ соус.",
    price: 28000,
    weightGrams: 350,
    calories: 820,
    protein: 46,
    fat: 48,
    carbs: 50,
    imageUrl: "/images/dishes/burger-smoke-bbq.jpg",
    badges: ["HIT", "SPICY"],
    allergens: ["gluten", "dairy", "spicy", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 7,
    modifierGroups: [
      {
        name: "Размер порции",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (Medium)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой (двойная котлета)", priceDelta: 10000, caloriesDelta: 270 },
        ],
      },
      {
        name: "Допы",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 2,
        options: [
          { name: "Маринованный халапеньо", priceDelta: 4000, caloriesDelta: 10 },
          { name: "Двойной бекон", priceDelta: 8000, caloriesDelta: 130 },
        ],
      },
    ],
  },
  {
    slug: "burger-truffle-melt",
    categorySlug: "burgers",
    name: "Трюфель Мелт Бургер",
    description:
      "Мраморная говядина, каскад из швейцарского сыра и чеддера, обжаренные лесные грибы и бархатный трюфельный айоли на бриоши с чёрным перцем.",
    price: 32000,
    weightGrams: 335,
    calories: 790,
    protein: 41,
    fat: 50,
    carbs: 43,
    imageUrl: "/images/dishes/burger-truffle-melt.jpg",
    badges: ["NEW"],
    allergens: ["gluten", "dairy", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 8,
    modifierGroups: [
      {
        name: "Сырный каскад",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (швейцарский + чеддер)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой (двойная сырная ванна)", priceDelta: 10000, caloriesDelta: 180 },
        ],
      },
    ],
  },
  {
    slug: "hotdog-berlin-grill",
    categorySlug: "hotdogs",
    name: "Хот-Дог «Берлин Гриль»",
    description:
      "Копчёная братвурст-колбаска с углей в сливочной бриоши с хрустящим жареным луком, корнишонами и зигзагом дижонской горчицы.",
    price: 13000,
    weightGrams: 240,
    calories: 520,
    protein: 21,
    fat: 30,
    carbs: 41,
    imageUrl: "/images/dishes/hotdog-berlin-grill.jpg",
    badges: ["HIT"],
    allergens: ["gluten", "mustard", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 9,
    modifierGroups: [
      {
        name: "Размер и колбаска",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (1 сосиска)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой (двойная сосиска)", priceDelta: 5000, caloriesDelta: 190 },
        ],
      },
      {
        name: "Добавить",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 2,
        options: [
          { name: "Кранч-лук экстра", priceDelta: 4000, caloriesDelta: 65 },
          { name: "Тёртый чеддер", priceDelta: 6000, caloriesDelta: 95 },
        ],
      },
    ],
  },
  {
    slug: "hotdog-chili-cheese",
    categorySlug: "hotdogs",
    name: "Хот-Дог «Чили Чиз»",
    description:
      "Гриль-колбаска под пряным говяжьим соусом чили кон карне, горячим чеддером и свежими ломтиками зелёного халапеньо.",
    price: 20000,
    weightGrams: 270,
    calories: 590,
    protein: 25,
    fat: 35,
    carbs: 43,
    imageUrl: "/images/dishes/hotdog-chili-cheese.jpg",
    badges: ["SPICY"],
    allergens: ["gluten", "dairy", "spicy", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 10,
    modifierGroups: [
      {
        name: "Размер и острота",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (острый)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большой (двойной чили)", priceDelta: 5000, caloriesDelta: 165 },
        ],
      },
    ],
  },
  {
    slug: "fries-truffle-parmesan",
    categorySlug: "fries",
    name: "Фри «Трюфель и Пармезан»",
    description:
      "Хрустящий золотистый картофель с кожурой, тёплое трюфельное масло, облако выдержанного пармезана и свежая петрушка.",
    price: 15000,
    weightGrams: 210,
    calories: 440,
    protein: 9,
    fat: 22,
    carbs: 51,
    imageUrl: "/images/dishes/fries-truffle-parmesan.jpg",
    badges: ["HIT"],
    allergens: ["dairy"],
    isAvailable: true,
    isCombo: false,
    isUpsell: true,
    sortOrder: 11,
    modifierGroups: [
      {
        name: "Размер порции",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Стандарт (210 г)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Большая (310 г)", priceDelta: 7000, caloriesDelta: 190 },
        ],
      },
    ],
  },
  {
    slug: "fries-cheese-bacon",
    categorySlug: "fries",
    name: "Фри «Чеддер и Бекон»",
    description:
      "Двойная обжарка хрустящего картофеля под тягучим соусом чеддер, крошкой копчёного бекона и зелёным луком.",
    price: 22000,
    weightGrams: 250,
    calories: 560,
    protein: 15,
    fat: 32,
    carbs: 52,
    imageUrl: "/images/dishes/fries-cheese-bacon.jpg",
    badges: ["HIT"],
    allergens: ["dairy", "meat"],
    isAvailable: true,
    isCombo: false,
    isUpsell: false,
    sortOrder: 12,
    modifierGroups: [
      {
        name: "Усилить вкус",
        type: ModifierType.MULTIPLE,
        required: false,
        maxSelect: 2,
        options: [
          { name: "Кольца халапеньо", priceDelta: 4000, caloriesDelta: 10 },
          { name: "Двойной сырный соус", priceDelta: 6000, caloriesDelta: 130 },
        ],
      },
    ],
  },
  {
    slug: "drink-cola-smoke",
    categorySlug: "sauces-drinks",
    name: "Coca-Cola 0.5 л",
    description:
      "Классическая охлаждённая Coca-Cola в бутылке 0.5 л — идеальный напиток к бургеру, шаурме или хот-догу.",
    price: 8000,
    weightGrams: 500,
    calories: 210,
    protein: 0,
    fat: 0,
    carbs: 53,
    imageUrl: "/images/dishes/drink-cola-smoke.jpg",
    badges: ["HIT", "VEGAN"],
    allergens: [],
    isAvailable: true,
    isCombo: false,
    isUpsell: true,
    sortOrder: 13,
    modifierGroups: [
      {
        name: "Подача",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Охлаждённая (0.5 л)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "Со стаканом и льдом", priceDelta: 0, caloriesDelta: 0 },
        ],
      },
    ],
  },
  {
    slug: "drink-cola-1l",
    categorySlug: "sauces-drinks",
    name: "Coca-Cola 1 л",
    description:
      "Большая бутылка классической охлаждённой Coca-Cola объёмом 1 литр — выгодно для сытного комбо и компании.",
    price: 14000,
    weightGrams: 1000,
    calories: 420,
    protein: 0,
    fat: 0,
    carbs: 106,
    imageUrl: "/images/dishes/drink-cola-1l.jpg",
    badges: ["HIT", "VEGAN"],
    allergens: [],
    isAvailable: true,
    isCombo: false,
    isUpsell: true,
    sortOrder: 14,
    modifierGroups: [
      {
        name: "Подача",
        type: ModifierType.SINGLE,
        required: true,
        options: [
          { name: "Охлаждённая (1 л)", priceDelta: 0, caloriesDelta: 0, isDefault: true },
          { name: "С 2 стаканами и льдом", priceDelta: 0, caloriesDelta: 0 },
        ],
      },
    ],
  },
  {
    slug: "sauce-mustard-gold",
    categorySlug: "sauces-drinks",
    name: "Соус «Золотая Горчица»",
    description:
      "Фирменный густой медово-горчичный соус с цельными зёрнами горчицы и свежемолотым чёрным перцем — идеально к картофелю и шаурме.",
    price: 5000,
    weightGrams: 55,
    calories: 115,
    protein: 2,
    fat: 9,
    carbs: 7,
    imageUrl: "/images/dishes/sauce-mustard-gold.jpg",
    badges: ["HIT", "VEGAN"],
    allergens: ["mustard"],
    isAvailable: true,
    isCombo: false,
    isUpsell: true,
    sortOrder: 15,
    modifierGroups: [],
  },
];

const PROMOS = [
  {
    code: "GRILL15",
    description: "Скидка 15% на заказ от 50 000 сум",
    discountType: DiscountType.PERCENT,
    value: 15,
    minOrderAmount: 50000,
    freeDelivery: false,
    isActive: true,
  },
  {
    code: "EMBER200",
    description: "Скидка 15 000 сум при заказе от 75 000 сум",
    discountType: DiscountType.FIXED,
    value: 15000,
    minOrderAmount: 75000,
    freeDelivery: false,
    isActive: true,
  },
  {
    code: "FREESHIP",
    description: "Бесплатная доставка от 40 000 сум",
    discountType: DiscountType.FIXED,
    value: 0,
    minOrderAmount: 40000,
    freeDelivery: true,
    isActive: true,
  },
];

async function main() {
  console.log("Seeding EMBER YARD database (Tashkent UZS)...");

  // 1. Users
  const clientHash = await bcrypt.hash("Client123!", 10);
  const adminHash = await bcrypt.hash("Admin123!", 10);

  const clientUser = await prisma.user.upsert({
    where: { email: "client@emberyard.ru" },
    update: {
      name: "Алексей Волков",
      phone: "+998 94 674-47-41",
      role: Role.CLIENT,
      bonusPoints: 25000,
    },
    create: {
      email: "client@emberyard.ru",
      name: "Алексей Волков",
      phone: "+998 94 674-47-41",
      passwordHash: clientHash,
      role: Role.CLIENT,
      bonusPoints: 25000,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@emberyard.ru" },
    update: {
      name: "Шеф-Админ Эмбер",
      phone: "+998 90 000-00-01",
      role: Role.ADMIN,
    },
    create: {
      email: "admin@emberyard.ru",
      name: "Шеф-Админ Эмбер",
      phone: "+998 90 000-00-01",
      passwordHash: adminHash,
      role: Role.ADMIN,
      bonusPoints: 0,
    },
  });

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 3. Menu Items & Modifiers
  const itemMap = new Map<string, { id: string; name: string; price: number; imageUrl: string }>();

  for (const item of MENU_ITEMS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Category ${item.categorySlug} not found`);
    }

    const menuRecord = await prisma.menuItem.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        price: item.price,
        oldPrice: item.oldPrice ?? null,
        weightGrams: item.weightGrams,
        calories: item.calories,
        protein: item.protein,
        fat: item.fat,
        carbs: item.carbs,
        imageUrl: item.imageUrl,
        badges: item.badges,
        allergens: item.allergens,
        isAvailable: item.isAvailable,
        isCombo: item.isCombo,
        isUpsell: item.isUpsell,
        sortOrder: item.sortOrder,
        categoryId,
      },
      create: {
        slug: item.slug,
        name: item.name,
        description: item.description,
        price: item.price,
        oldPrice: item.oldPrice ?? null,
        weightGrams: item.weightGrams,
        calories: item.calories,
        protein: item.protein,
        fat: item.fat,
        carbs: item.carbs,
        imageUrl: item.imageUrl,
        badges: item.badges,
        allergens: item.allergens,
        isAvailable: item.isAvailable,
        isCombo: item.isCombo,
        isUpsell: item.isUpsell,
        sortOrder: item.sortOrder,
        categoryId,
      },
    });

    itemMap.set(item.slug, {
      id: menuRecord.id,
      name: menuRecord.name,
      price: menuRecord.price,
      imageUrl: menuRecord.imageUrl,
    });

    await prisma.modifierGroup.deleteMany({
      where: { menuItemId: menuRecord.id },
    });

    for (const group of item.modifierGroups) {
      await prisma.modifierGroup.create({
        data: {
          name: group.name,
          type: group.type,
          required: group.required,
          maxSelect: group.maxSelect ?? null,
          menuItemId: menuRecord.id,
          options: {
            create: group.options.map((opt) => ({
              name: opt.name,
              priceDelta: opt.priceDelta,
              caloriesDelta: opt.caloriesDelta,
              isDefault: opt.isDefault ?? false,
            })),
          },
        },
      });
    }
  }

  // 4. Promo codes
  for (const promo of PROMOS) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: promo,
      create: promo,
    });
  }

  // 5. Queue counter (ensure at least 103)
  await prisma.queueCounter.upsert({
    where: { id: "daily" },
    update: {},
    create: {
      id: "daily",
      prefix: "A",
      currentNumber: 103,
    },
  });

  // 6. Favorites for demo client
  for (const slug of ["burger-mustard-smash", "shawarma-ember"]) {
    const item = itemMap.get(slug);
    if (item) {
      await prisma.favorite.upsert({
        where: {
          userId_menuItemId: {
            userId: clientUser.id,
            menuItemId: item.id,
          },
        },
        update: {},
        create: {
          userId: clientUser.id,
          menuItemId: item.id,
        },
      });
    }
  }

  // 7. Demo orders (keep synced with current UZS prices)
  const smashBurger = itemMap.get("burger-mustard-smash")!;
  const truffleFries = itemMap.get("fries-truffle-parmesan")!;
  const shawarmaEmber = itemMap.get("shawarma-ember")!;
  const smokeCola = itemMap.get("drink-cola-smoke")!;
  const hotdogChili = itemMap.get("hotdog-chili-cheese")!;

  const sum101 = smashBurger.price + truffleFries.price;
  const existingDemo101 = await prisma.order.findUnique({ where: { orderNumber: "EY-DEMO-101" } });
  if (existingDemo101 && existingDemo101.total !== sum101) {
    await prisma.order.delete({ where: { id: existingDemo101.id } });
  }
  if (!existingDemo101 || existingDemo101.total !== sum101) {
    await prisma.order.create({
      data: {
        orderNumber: "EY-DEMO-101",
        queueCode: "A-101",
        source: OrderSource.WEB,
        fulfillment: FulfillmentType.PICKUP,
        status: OrderStatus.COMPLETED,
        customerName: clientUser.name,
        customerPhone: clientUser.phone ?? "+998 94 674-47-41",
        subtotal: sum101,
        discountAmount: 0,
        deliveryFee: 0,
        bonusUsed: 0,
        bonusEarned: Math.round(sum101 * 0.05),
        total: sum101,
        userId: clientUser.id,
        items: {
          create: [
            {
              menuItemId: smashBurger.id,
              nameSnapshot: smashBurger.name,
              imageSnapshot: smashBurger.imageUrl,
              unitPrice: smashBurger.price,
              quantity: 1,
              totalPrice: smashBurger.price,
              modifiersJson: [{ id: "seed-1", name: "Стандарт (двойной смэш)", priceDelta: 0 }],
            },
            {
              menuItemId: truffleFries.id,
              nameSnapshot: truffleFries.name,
              imageSnapshot: truffleFries.imageUrl,
              unitPrice: truffleFries.price,
              quantity: 1,
              totalPrice: truffleFries.price,
              modifiersJson: [{ id: "seed-2", name: "Стандарт (210 г)", priceDelta: 0 }],
            },
          ],
        },
      },
    });
  }

  const sum102 = shawarmaEmber.price + smokeCola.price;
  const existingDemo102 = await prisma.order.findUnique({ where: { orderNumber: "EY-DEMO-102" } });
  if (existingDemo102 && existingDemo102.total !== sum102) {
    await prisma.order.delete({ where: { id: existingDemo102.id } });
  }
  if (!existingDemo102 || existingDemo102.total !== sum102) {
    await prisma.order.create({
      data: {
        orderNumber: "EY-DEMO-102",
        queueCode: "A-102",
        source: OrderSource.KIOSK,
        fulfillment: FulfillmentType.DINE_IN,
        status: OrderStatus.READY,
        customerName: "Гость #102",
        customerPhone: "Киоск #1",
        subtotal: sum102,
        discountAmount: 0,
        deliveryFee: 0,
        bonusUsed: 0,
        bonusEarned: 0,
        total: sum102,
        items: {
          create: [
            {
              menuItemId: shawarmaEmber.id,
              nameSnapshot: shawarmaEmber.name,
              imageSnapshot: shawarmaEmber.imageUrl,
              unitPrice: shawarmaEmber.price,
              quantity: 1,
              totalPrice: shawarmaEmber.price,
              modifiersJson: [{ id: "seed-3", name: "Стандарт (390 г)", priceDelta: 0 }],
            },
            {
              menuItemId: smokeCola.id,
              nameSnapshot: smokeCola.name,
              imageSnapshot: smokeCola.imageUrl,
              unitPrice: smokeCola.price,
              quantity: 1,
              totalPrice: smokeCola.price,
              modifiersJson: [{ id: "seed-4", name: "Охлаждённая (0.5 л)", priceDelta: 0 }],
            },
          ],
        },
      },
    });
  }

  const sum103 = hotdogChili.price * 2;
  const existingDemo103 = await prisma.order.findUnique({ where: { orderNumber: "EY-DEMO-103" } });
  if (existingDemo103 && existingDemo103.total !== sum103) {
    await prisma.order.delete({ where: { id: existingDemo103.id } });
  }
  if (!existingDemo103 || existingDemo103.total !== sum103) {
    await prisma.order.create({
      data: {
        orderNumber: "EY-DEMO-103",
        queueCode: "A-103",
        source: OrderSource.WEB,
        fulfillment: FulfillmentType.PICKUP,
        status: OrderStatus.PREPARING,
        customerName: clientUser.name,
        customerPhone: clientUser.phone ?? "+998 94 674-47-41",
        subtotal: sum103,
        discountAmount: 0,
        deliveryFee: 0,
        bonusUsed: 0,
        bonusEarned: Math.round(sum103 * 0.05),
        total: sum103,
        userId: clientUser.id,
        items: {
          create: [
            {
              menuItemId: hotdogChili.id,
              nameSnapshot: hotdogChili.name,
              imageSnapshot: hotdogChili.imageUrl,
              unitPrice: hotdogChili.price,
              quantity: 2,
              totalPrice: sum103,
              modifiersJson: [{ id: "seed-5", name: "Стандарт (острый)", priceDelta: 0 }],
            },
          ],
        },
      },
    });
  }

  console.log("Seed completed (Tashkent UZS): 2 users, 6 categories, 15 menu items, 3 promos, 3 demo orders.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
