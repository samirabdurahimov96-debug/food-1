# TASKS — План разработки EMBER YARD

Формат отслеживания: каждый шаг и подшаг отмечается `[x]` по факту выполнения, после каждого большого шага фиксируется git-коммит.

## Шаг 1. Документация и инициализация проекта
- [x] 1.1. Создать структуру проекта `d:\с\ember-yard` и инициализировать git-репозиторий (`main`) с локальным конфигом.
- [x] 1.2. Написать продуктовые и технические документы `PRD.md`, `SPEC.md`, `TASKS.md`.
- [x] 1.3. Настроить `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `.env.example`.
- [x] 1.4. Установить npm-зависимости (Next.js 15, React 19, Prisma 6, `@google/genai`, `jose`, `bcryptjs`, `zod`, `lucide-react`, `@electric-sql/pglite`, `@playwright/test`) и настроить `.env` с `GEMINI_MODEL="gemini-3.1-flash-lite"`.
- [x] 1.5. Коммит Шага 1 (`feat: initialize project documentation (PRD, SPEC, TASKS) and Next.js workspace`).

## Шаг 2. PostgreSQL (Prisma), локальный PGlite сервер и сиды
- [x] 2.1. Описать схему `prisma/schema.prisma` (`User`, `Category`, `MenuItem`, `ModifierGroup`, `ModifierOption`, `PromoCode`, `Order`, `OrderItem`, `Favorite`, `QueueCounter`, `AiComboLog`).
- [x] 2.2. Создать скрипт `scripts/pg-local.mjs` на базе `@electric-sql/pglite` + `@electric-sql/pglite-socket` (порт 5433) и запустить его в фоне.
- [x] 2.3. Создать синглтон `src/lib/prisma.ts`.
- [x] 2.4. Написать идемпотентный `prisma/seed.ts` (демо-клиент и админ, 6 категорий, 14 блюд с КБЖУ, аллергенами и модификаторами, 3 промокода, счётчик очереди и тестовые заказы).
- [x] 2.5. Выполнить `prisma generate`, `prisma db push` и прогнать `prisma/seed.ts` (проверить идемпотентность).
- [x] 2.6. Коммит Шага 2 (`feat(db): configure PostgreSQL Prisma schema, local PGlite server, and rich seed data`).

## Шаг 3. Авторизация (JWT + RBAC) и серверные API Route Handlers
- [x] 3.1. Реализовать `src/lib/auth.ts` (`bcryptjs`, `jose` HS256 JWT cookie `ember_session`, `getCurrentUser`, `requireAuth`, `requireAdmin`).
- [x] 3.2. Создать общие типы и схемы валидации `src/types/domain.ts`, `src/lib/validation.ts`, `src/lib/pricing.ts`.
- [x] 3.3. Реализовать API авторизации (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`).
- [x] 3.4. Реализовать публичные и клиентские API (`/api/menu`, `/api/promos/validate`, `/api/orders`, `/api/orders/[id]`, `/api/queue`, `/api/favorites`, `/api/favorites/toggle`, `/api/profile`).
- [x] 3.5. Реализовать админские и кухонные API (`/api/admin/menu`, `/api/admin/menu/[id]`, `/api/kds/orders`, `/api/kds/orders/[id]`).
- [x] 3.6. Проверить `typecheck` и сделать коммит Шага 3 (`feat(api): add JWT auth, RBAC, orders with queue numbers, profile, admin and KDS endpoints`).

## Шаг 4. Интеграция Gemini 3.1 Flash-Lite и AI-Конструктор API
- [x] 4.1. Реализовать `src/lib/gemini.ts` с моделью `gemini-3.1-flash-lite`, строгим JSON `responseSchema`, фильтрацией стоп-листа и аллергенов, серверным расчётом цены (-10%) и КБЖУ.
- [x] 4.2. Реализовать `POST /api/ai/builder` с сохранением логов генерации в `AiComboLog`.
- [x] 4.3. Выполнить live smoke-проверку вызова `gemini-3.1-flash-lite` для сборки персонального комбо.
- [x] 4.4. Коммит Шага 4 (`feat(ai): integrate Gemini 3.1 Flash-Lite personal combo builder API`).

## Шаг 5. Студийные фото блюд и дизайн-система Dark Luxury
- [x] 5.1. Подготовить 14 локальных студийных фотографий блюд в `public/images/dishes/` в едином Dark Luxury стиле.
- [x] 5.2. Настроить `src/app/layout.tsx` (Montserrat + Plus Jakarta Sans с кириллицей, anti-FOUC theme script) и `src/app/globals.css` (токены Dark/Light Luxury, `#FFB703` + `#141414`, микроанимации, скругления 16–24px).
- [x] 5.3. Реализовать провайдеры `ThemeProvider`, `AuthProvider`, `CartProvider` и компоненты `Navbar`, `Footer`.
- [x] 5.4. Коммит Шага 5 (`feat(ui): generate Dark Luxury food photography assets and build design system foundation`).

## Шаг 6. Главная витрина (`/`), карусель комбо, кастомизатор и закреплённая корзина
- [x] 6.1. Создать интерактивную карусель комбо-наборов `ComboHeroCarousel` с мгновенным добавлением в корзину.
- [x] 6.2. Создать каталог меню `MenuCatalog` и карточки `DishCard` (фильтры категорий, Хит/Острое/Новинка/Веган, поиск, вес/ккал, счётчик `+ / N / −`, избранное).
- [x] 6.3. Реализовать модальное окно кастомизации ингредиентов `DishCustomizeModal` с пересчётом цены и КБЖУ.
- [x] 6.4. Реализовать закреплённую правую корзину `CartSidebar` (десктоп) и нижнюю плавающую плашку `MobileCartBar` (мобильные) с апселлом, промокодами и бонусами.
- [x] 6.5. Собрать главную страницу `src/app/page.tsx` и сделать коммит Шага 6 (`feat(storefront): implement combo hero carousel, menu catalog, dish customizer, and sticky cart`).

## Шаг 7. Страница «AI-Конструктор», Киоск, чекаут, трекер заказа и табло очереди
- [x] 7.1. Реализовать пошаговую страницу `/ai-builder` (`AiBuilderWizard`) с 1-клик добавлением собранного Gemini комбо в корзину.
- [x] 7.2. Реализовать сенсорный режим киоска `/kiosk` (`KioskTerminal`) с крупными тач-карточками, быстрым апселлом и выдачей талона электронной очереди.
- [x] 7.3. Реализовать страницу чекаута `/checkout`, живой трекер заказа `/orders/[id]` и публичное табло очереди `/queue`.
- [x] 7.4. Коммит Шага 7 (`feat(flows): build Gemini AI-Builder wizard, touch Kiosk mode, checkout, live order tracker, and queue display`).

## Шаг 8. Авторизация, Личный кабинет (`/profile`), Админ-панель (`/admin`) и KDS (`/kds`)
- [x] 8.1. Создать страницы `/login` и `/register` с валидацией и быстрым демо-входом (Клиент / Админ).
- [x] 8.2. Создать Личный кабинет `/profile` (бонусный баланс, история заказов с повтором в 1 клик, избранное).
- [x] 8.3. Создать кухонный экран KDS `/kds` с живым обновлением и сменой статусов заказов.
- [x] 8.4. Создать Админ-панель `/admin` (KPI-метрики, стоп-лист в 1 клик, CRUD блюд).
- [x] 8.5. Коммит Шага 8 (`feat(admin-profile): implement auth pages, client profile with bonuses/favorites, Admin panel, and KDS`).

## Шаг 9. Линтеры, сборка и сквозное Playwright E2E-тестирование
- [x] 9.1. Пройти `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` без единой ошибки.
- [x] 9.2. Настроить `playwright.config.ts` и написать комплексный E2E-набор `e2e/ember-yard.spec.ts` (витрина, корзина, промокод, AI-конструктор с реальным Gemini 3.1 Flash-Lite, киоск, чекаут, очередь, профиль, админ-стоп-лист, KDS, мобильный viewport, проверка картинок и отсутствия ошибок консоли).
- [x] 9.3. Установить браузер Chromium и добиться 100% прохождения `npm.cmd run test:e2e`.
- [x] 9.4. Коммит Шага 9 (`test(e2e): add comprehensive Playwright E2E suite and verify lint, typecheck, and production build`).

## Шаг 10. Публикация в GitHub (GitHub CLI) и деплой на Vercel (Vercel CLI)
- [x] 10.1. Проверить наличие и авторизацию `gh` и `vercel`, а также подготовить облачную PostgreSQL БД (Neon Postgres) для Vercel.
- [x] 10.2. Создать/подключить репозиторий на GitHub через `gh` CLI и запушить код (`https://github.com/samirabdurahimov96-debug/food-1`).
- [x] 10.3. Настроить переменные окружения и выполнить production-деплой через `vercel` CLI (`https://ember-yard-tau.vercel.app`).
