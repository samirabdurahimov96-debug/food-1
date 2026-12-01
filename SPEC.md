# SPEC — Техническая спецификация EMBER YARD

## 1. Технологический стек
- **Фреймворк**: Next.js 15 (`App Router`, React 19, TypeScript 5.8 strict)
- **Стилизация**: Tailwind CSS v4 (`@tailwindcss/postcss`) + CSS custom properties (Dark Luxury & Light Luxury)
- **Шрифты**: `next/font/google` — `Montserrat` (500–800) и `Plus Jakarta Sans` (400–700), `subsets: ["latin", "cyrillic"]`
- **Иконки**: `lucide-react`
- **База данных**: PostgreSQL + Prisma ORM 6 (`@prisma/client`, `prisma`)
  - Локальный dev/test runtime без Docker и без проблем с кириллическими путями Windows: `@electric-sql/pglite` + `@electric-sql/pglite-socket` (`scripts/pg-local.mjs`, порт `5433`, директория `.pglite-data`)
  - Production (Vercel): внешний облачный PostgreSQL (Neon / Supabase / Prisma Postgres) через `DATABASE_URL`
- **Авторизация и безопасность**: `bcryptjs` (хеширование паролей), `jose` (HS256 JWT в HTTP-only cookie `ember_session`), валидация `zod`
- **AI**: Google GenAI SDK (`@google/genai`), модель **`gemini-3.1-flash-lite`** строго на сервере
- **Тестирование и качество**: ESLint (`eslint-config-next`), TypeScript (`tsc --noEmit`), Playwright (`@playwright/test`)

---

## 2. Схема базы данных (`prisma/schema.prisma`)

### Перечисления (Enums)
- `Role`: `CLIENT` | `ADMIN`
- `ModifierType`: `SINGLE` | `MULTIPLE`
- `DiscountType`: `PERCENT` | `FIXED`
- `FulfillmentType`: `DELIVERY` | `PICKUP` | `DINE_IN`
- `OrderStatus`: `RECEIVED` | `PREPARING` | `READY` | `ON_THE_WAY` | `COMPLETED` | `CANCELLED`
- `OrderSource`: `WEB` | `KIOSK` | `AI_BUILDER`

### Модели
- **`User`**: `id`, `email` (unique), `name`, `phone`, `passwordHash`, `role` (`CLIENT`/`ADMIN`), `bonusPoints` (Int), связи с `orders`, `favorites`, `aiLogs`.
- **`Category`**: `id`, `slug` (unique), `name`, `description`, `sortOrder`, `items[]`.
- **`MenuItem`**: `id`, `slug` (unique), `name`, `description`, `price` (Int, ₽), `oldPrice` (Int?), `weightGrams` (Int), `calories`, `protein`, `fat`, `carbs`, `imageUrl`, `badges` (`String[]`: `HIT`, `SPICY`, `NEW`, `VEGAN`, `COMBO`), `allergens` (`String[]`), `isAvailable` (Boolean, для стоп-листа), `isCombo` (Boolean), `isUpsell` (Boolean), `sortOrder`, `categoryId`, `modifierGroups[]`.
- **`ModifierGroup`**: `id`, `name`, `type` (`SINGLE`/`MULTIPLE`), `required` (Boolean), `maxSelect` (Int?), `menuItemId`, `options[]`.
- **`ModifierOption`**: `id`, `name`, `priceDelta` (Int), `caloriesDelta` (Int), `isDefault` (Boolean), `groupId`.
- **`PromoCode`**: `id`, `code` (unique), `description`, `discountType` (`PERCENT`/`FIXED`), `value` (Int), `minOrderAmount` (Int), `freeDelivery` (Boolean), `isActive` (Boolean).
- **`Order`**: `id`, `orderNumber` (unique, `EY-YYYYMMDD-XXXX`), `queueCode` (`A-104`), `source` (`WEB`/`KIOSK`/`AI_BUILDER`), `fulfillment` (`DELIVERY`/`PICKUP`/`DINE_IN`), `status`, `customerName`, `customerPhone`, `deliveryAddress`, `comment`, `subtotal`, `discountAmount`, `deliveryFee`, `bonusUsed`, `bonusEarned`, `total`, `promoCode`, `userId?`, `items[]`, `createdAt`, `updatedAt`.
- **`OrderItem`**: `id`, `orderId`, `menuItemId`, `nameSnapshot`, `imageSnapshot`, `unitPrice`, `quantity`, `totalPrice`, `modifiersJson` (`Json`: `[{ id, name, priceDelta }]`).
- **`Favorite`**: `id`, `userId`, `menuItemId` (unique `[userId, menuItemId]`).
- **`QueueCounter`**: `id` (`"daily"`), `prefix` (`"A"`), `currentNumber` (Int).
- **`AiComboLog`**: `id`, `userId?`, `mood`, `targetCalories`, `budget`, `allergens` (`String[]`), `prompt`, `resultJson` (`Json`), `modelUsed`.

---

## 3. Авторизация и RBAC (`src/lib/auth.ts`)
- JWT payload: `{ sub: userId, email, role, name }` с подписью `HS256` и сроком жизни 7 дней.
- Cookie `ember_session`: `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `secure: process.env.NODE_ENV === "production"`.
- Серверные хелперы:
  - `getCurrentUser()` — читает cookie, верифицирует токен и подтягивает актуального пользователя из БД (без `passwordHash`).
  - `requireAuth()` — бросает `401` при отсутствии валидной сессии.
  - `requireAdmin()` — бросает `403`, если `role !== "ADMIN"`.

---

## 4. API-контракты

| Метод и путь | Доступ | Назначение |
|---|---|---|
| `POST /api/auth/register` | Public | Регистрация нового клиента (`CLIENT`), начисление 100 приветственных бонусов |
| `POST /api/auth/login` | Public | Авторизация по email/паролю, установка cookie |
| `POST /api/auth/logout` | Public | Очистка cookie |
| `GET /api/auth/me` | Public | Текущий пользователь или `{ user: null }` |
| `GET /api/menu` | Public | Категории, блюда (фильтры `category`, `badge`, `search`, `includeUnavailable`), upsell-позиции |
| `POST /api/promos/validate` | Public | Проверка промокода на сумму корзины |
| `GET /api/orders` | Auth | Заказы текущего пользователя |
| `POST /api/orders` | Public/Auth | Транзакционное создание заказа, пересчёт цен по БД, промокод, бонусы, генерация `queueCode` |
| `GET /api/orders/[id]` | Public | Детали и живой статус заказа для трекера `/orders/[id]` |
| `GET /api/queue` | Public | Активные номера очереди для `/queue` (`preparing`, `ready`) |
| `GET /api/favorites` | Auth | Избранные блюда пользователя |
| `POST /api/favorites/toggle` | Auth | Добавить/убрать блюдо из избранного |
| `GET /api/profile` | Auth | Данные профиля, бонусы, заказы, избранное |
| `GET /api/admin/menu` | Admin | Полный список меню (включая стоп-лист) + статистика |
| `POST /api/admin/menu` | Admin | Создание новой позиции меню |
| `PATCH /api/admin/menu/[id]` | Admin | Обновление позиции / переключение стоп-листа |
| `DELETE /api/admin/menu/[id]` | Admin | Удаление позиции меню |
| `GET /api/kds/orders` | Admin | Активные заказы кухни |
| `PATCH /api/kds/orders/[id]` | Admin | Смена статуса заказа (`RECEIVED → PREPARING → READY → ON_THE_WAY → COMPLETED / CANCELLED`) |
| `POST /api/ai/builder` | Public/Auth | Персональный AI-конструктор комбо через `gemini-3.1-flash-lite` |

---

## 5. Спецификация Gemini 3.1 Flash-Lite (`/api/ai/builder`)
- Модель: `gemini-3.1-flash-lite` (из `process.env.GEMINI_MODEL`, default `gemini-3.1-flash-lite`).
- Вход (`Zod`):
  - `mood`: `"hearty" | "quick" | "spicy" | "light" | "party"`
  - `targetCalories`: `400..2800`
  - `macroFocus`: `"balanced" | "high_protein" | "max_taste"`
  - `allergens`: `string[]` (`"gluten"`, `"dairy"`, `"mustard"`, `"sesame"`, `"spicy"`, `"meat"`)
  - `budget`: `350..3500`
  - `customPrompt`: `string` (опционально)
- Гарантии безопасности и детерминизма:
  1. До вызова Gemini каталог фильтруется на сервере по `isAvailable === true` и отсутствию пересечений с `allergens` (при `"meat"` допускаются только позиции с `VEGAN`).
  2. Gemini получает строгий `responseSchema` (JSON) и список разрешённых `menuItemId` + `modifierOptionId`.
  3. Ответ валидируется `Zod`-схемой; любые несуществующие или запрещённые ID отбрасываются и при необходимости заменяются безопасными позициями из отфильтрованного пула.
  4. Итоговые цена, КБЖУ и 10% комбо-скидка вычисляются строго на сервере.

---

## 6. Дизайн-токены и маршруты UI
- **Цветовая система**:
  - Dark Luxury (default dark): фон `#0C0C0E`, карточки `#141417`, повышенные поверхности `#1A1A1F`, бордер `#26262E`, текст `#F4F4F5`, приглушённый `#A1A1AA`.
  - Light Luxury: фон `#F8F7F4`, карточки `#FFFFFF`, повышенные `#F1EFEA`, бордер `#E4E2DC`, текст `#141414`, приглушённый `#52525B`.
  - Brand Accent: Горчично-жёлтый `#FFB703` (hover `#FCA311`) + текст на акценте `#141414`; Острый акцент `#FF5A1F`; Успех/Веган `#22C55E`.
- **Радиусы**: карточки и модалки `16px–24px` (`rounded-2xl`, `rounded-3xl`), кнопки/инпуты `12px–16px`.
- **Маршруты**:
  - `/` — Витрина: Hero-карусель комбо + каталог с фильтрами + закреплённая правая корзина (или mobile drawer).
  - `/ai-builder` — Пошаговый AI-конструктор на Gemini 3.1 Flash-Lite.
  - `/kiosk` — Сенсорный режим киоска с быстрым апселлом и талоном очереди.
  - `/queue` — Публичное табло электронной очереди.
  - `/checkout` — Оформление заказа.
  - `/orders/[id]` — Живой трекер заказа с номером очереди.
  - `/login`, `/register` — Аутентификация с демо-кнопками.
  - `/profile` — Личный кабинет (бонусы, история заказов, повтор в 1 клик, избранное).
  - `/kds` — Экран кухни (Admin).
  - `/admin` — Панель управления меню и стоп-листом (Admin).
