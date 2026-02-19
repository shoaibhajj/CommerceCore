# CommerceCore — Commit Notes

> هذا الملف هو مرجع تعليمي **عملي** يشرح ماذا فعلنا داخل كل Commit ولماذا.
>
> ملاحظة: هذا README يغطي فقط **Commit 2** و **Commit 3** حسب طلبك.

---

## ✅ Commit 2

### Commit message

```bash
git commit -m "feat: setup Redux Toolkit store with cart and UI slices + RTK Query base API"
```

### الهدف من هذا الـ commit

بناء طبقة State Management احترافية ومقسّمة بوضوح:

- **Client State**: حالة تخص الواجهة/المستخدم محلياً (مثل cart, sidebar).
- **Server State**: بيانات تأتي من السيرفر (products, categories, settings) مع caching وإعادة جلب تلقائية.

في هذا commit جهزنا الأساس لهذه المنظومة عبر:

- `store/index.ts` (configureStore)
- `store/api/baseApi.ts` (RTK Query base API)
- `store/hooks.ts` (typed hooks)
- `store/slices/cartSlice.ts` و `store/slices/uiSlice.ts`

---

### 1) لماذا Redux Toolkit؟ (وليس Redux الكلاسيكي)

Redux الكلاسيكي يحتاج Boilerplate كثير (actions types, action creators, switch reducers...).
Redux Toolkit (RTK) يختصر هذا باستخدام:

- `createSlice()` لإنشاء reducer + actions بنفس الملف.
- `configureStore()` لتجهيز store مع middleware جاهزة.
- Immer داخلياً: تكتب كأنك تعدّل state مباشرة لكنه فعلياً يحافظ على immutability.

**مثال Immer (الفكرة):**

```ts
existingItem.quantity += 1;
```

هذا يبدو كـ mutation، لكن RTK يستخدم Immer ليحوّلها إلى immutable update بأمان.

---

### 2) الفرق بين Server State و Client State (مهم جداً)

#### A) Client State (Redux slices)

أمثلة:

- محتويات السلة (cart items)
- هل drawer مفتوح؟
- هل sidebar مفتوح؟
- مودال مفتوح حالياً؟

هذه لا تحتاج caching ولا refetch ولا status مثل loading/error.

#### B) Server State (RTK Query)

أمثلة:

- Products list
- Categories list
- Settings (site name, logo, theme)

هنا نحتاج:

- caching
- loading/error states
- invalidation (بعد create/update/delete)
- إعادة جلب تلقائية

**وهذا هو سبب استخدام RTK Query بدل كتابة fetch + slices يدوياً.**

---

### 3) ملف `store/api/baseApi.ts` — ماذا يفعل بالضبط؟

هذا الملف هو “المركز” الذي سنحقن فيه كل endpoints لاحقاً.

```ts
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Products', 'Categories', 'Settings', 'Users'],
  endpoints: () => ({}),
});
```

#### شرح كل جزء

- `reducerPath: 'api'`
  - اسم المفتاح داخل Redux store الذي سيحمل cache الخاص بـ RTK Query.
  - سيظهر في الـ state كـ `state.api`.

- `baseQuery: fetchBaseQuery({ baseUrl: '/api' })`
  - wrapper حول `fetch`.
  - أي endpoint لاحقاً سيبني URL من `/api`.
  - مثال: `query: () => '/products'` → يذهب فعلياً إلى `/api/products`.

- `tagTypes`
  - قائمة tags التي سنستخدمها لـ cache invalidation.
  - مثال لاحقاً: بعد `createProduct` نقول invalidates `Products:LIST` → RTK Query يعيد fetch للمنتجات تلقائياً.

- `endpoints: () => ({})`
  - نتركه فاضي لأننا سنستخدم `injectEndpoints()` من ملفات feature APIs.

#### لماذا نستخدم `injectEndpoints`؟

بدل ما نضع كل endpoints في ملف واحد ضخم، نقسمها حسب feature:

- `store/api/productsApi.ts`
- `store/api/categoriesApi.ts`
- `store/api/settingsApi.ts`

لكن جميعها تشترك بنفس cache و middleware.

---

### 4) ملف `store/index.ts` — configureStore + middleware

```ts
export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    cart: cartReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
});
```

#### لماذا نضيف `baseApi.reducer`؟

لأن RTK Query يحتاج مكان داخل Redux state ليخزن:

- cached responses
- request status
- timestamps
- subscriptions

بدونه: hooks مثل `useGetProductsQuery()` لن تعمل.

#### لماذا نضيف `baseApi.middleware`؟

هذه نقطة كثير ناس تنساها.
الـ middleware مسؤول عن ميزات RTK Query مثل:

- إدارة cache lifecycle
- polling
- refetch عند focus/reconnect
- invalidation/refetch flow

بدون middleware: بعض الميزات لن تعمل أو لن تُفهم لماذا لا يحدث refetch.

---

### 5) ملف `store/hooks.ts` — Typed hooks

```ts
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T): T => useSelector(selector);
```

#### لماذا نعمل typed hooks؟

لأن `useSelector` الافتراضي يعطي `state: any` في كثير إعدادات، فتضيع type-safety.

**مثال:**

```ts
const count = useAppSelector((state) => state.cart.items.length);
```

الـ IDE سيعرف أن `state.cart.items` array، ويعطي autocompletion وأخطاء صحيحة.

---

### 6) cartSlice — Reducer + Actions + Selectors

#### A) ما هو الـ Slice؟

Slice = قطعة من Redux state، لها:

- initialState
- reducers (تعديلات state)
- actions (مُولَّدة تلقائياً)

#### B) ما هي وظيفة الـ Selectors؟

**Selector** هو function تقرأ جزء محدد من الـ Redux state.

بدلاً من أن تكتب داخل كل component:

```ts
const items = useAppSelector((state) => state.cart.items);
```

تكتب:

```ts
const items = useAppSelector(selectCartItems);
```

**فوائد selectors:**

- توحيد الوصول للـ state بمكان واحد (إذا تغيّر شكل state، تعدّل selector واحد فقط).
- تسهيل الاختبار (test) وقراءة الكود.
- يمكن جعلها memoized (مهمة بالأداء).

---

### 7) Memoization و `createSelector` (Reselect pattern) — شرح معمّق

#### المشكلة: لماذا الحساب داخل component سيء؟

لو كتبت:

```ts
const total = useAppSelector((state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
);
```

هنا `reduce()` سيُنفّذ **على كل render** حتى لو:

- cart لم يتغير
- فقط تغير state آخر (مثل uiSlice)
- أو parent re-render

مع الوقت، في cart كبير أو UI معقد، هذا يسبب بطء غير ملاحظ بالبداية لكنه يظهر لاحقاً.

#### الحل: memoized selectors

نستخدم `createSelector` لإنشاء selector “ذاكرته” (memoized):

- يخزّن آخر input (مثلاً `cart.items`)
- يخزّن آخر output (مثلاً total)
- إذا input لم يتغير (نفس reference) لا يعيد الحساب، ويعيد output السابق.

**الكود الذي عندك:**

```ts
export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartItemCount = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartTotal = createSelector(selectCartItems, (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0)
);
```

#### كيف يعمل `createSelector` داخلياً (مفهومياً)

- `selectCartItems` هو **input selector**
- `(items) => ...` هو **result function**

Pseudo-logic (تبسيط):

```ts
let lastItemsRef = null;
let lastResult = null;

function selectCartTotal(state) {
  const items = state.cart.items;
  if (items === lastItemsRef) return lastResult;

  lastItemsRef = items;
  lastResult = items.reduce(...);
  return lastResult;
}
```

يعني لو `state.cart.items` نفس الـ array reference، لا يعيد reduce.

#### مثال عملي يوضح الفرق

افترض عندنا UI state مثل `isSidebarOpen` يتغير كثير.

- بدون memoization: كل تغيير بالـ sidebar سيعيد حساب `cartTotal`.
- مع memoization: تغيير sidebar لا يهم، لأن input selector (items) لم يتغير.

---

### 8) أين نستخدم selectors؟ (أمثلة)

#### مثال 1: Cart badge في Navbar

```tsx
const cartCount = useAppSelector(selectCartItemCount);
```

Navbar سيُعاد render لأسباب كثيرة، لكن `selectCartItemCount` لن يعيد reduce إلا عندما تتغير `cart.items`.

#### مثال 2: Cart drawer

```tsx
const isOpen = useAppSelector(selectCartDrawerOpen);
const items = useAppSelector(selectCartItems);
const total = useAppSelector(selectCartTotal);
```

الكود يصبح واضح ومقسم:

- open state
- items
- derived data (total)

---

### 9) ملاحظة مهمة جداً عن الـ memoization

Memoization يعتمد على reference equality.

RTK + Immer يحافظان غالباً على نفس references للأجزاء التي لم تتغير.
لكن إذا كنت تعيد إنشاء array جديد دائماً بلا داعٍ، ستفقد فائدة memoization.

مثال سيء:

```ts
state.items = [...state.items]; // creates new reference without changes
```

---

### 10) uiSlice — لماذا موجود؟

`uiSlice` يضع حالات UI العامة بمكان واحد.
مثال:

- sidebar open/close
- active modal

هذا يمنع prop drilling.
بدل ما تمرر `isSidebarOpen` عبر 4 مكونات، تقرأه مباشرة من store.

---

## ✅ Commit 3

### Commit message

```bash
git commit -m "feat: setup shadcn/ui, design tokens, and utility functions"
```

### الهدف من هذا الـ commit

- تجهيز UI system قوي ومملوك للمشروع.
- وضع الأساس لـ dynamic theming عبر CSS variables.
- إضافة helpers مشتركة تُستخدم في كل المكونات.

---

### 1) لماذا shadcn/ui؟

shadcn/ui ليس library components جاهزة مغلقة مثل MUI.
بل هو generator ينسخ source code للمكونات داخل مشروعك (`components/ui`).

**النتيجة:**

- أنت تملك الكود.
- يمكنك تعديله بحرية.
- bundle أصغر (تضيف فقط ما تحتاجه).

---

### 2) Design tokens في Tailwind v4 (`@theme`)

في Tailwind v4 الطريقة الموصى بها لتعريف tokens هي `@theme {}`.

مثال:

```css
@theme {
  --color-background: hsl(0 0% 100%);
  --color-foreground: hsl(240 10% 3.9%);
  --color-border: hsl(240 5.9% 90%);
  --radius: 0.5rem;
}
```

هذا يفعّل utilities مثل:

- `bg-background`
- `text-foreground`
- `border-border`

**السبب:** Tailwind v4 يبني theme من هذه المتغيرات مباشرة.

---

### 3) لماذا أنشأنا `lib/utils.ts`؟

هذا ملف helpers مشتركة، هدفه:

- تقليل تكرار الكود
- توحيد سلوك الأشياء المتكررة (class merging, currency formatting)
- إبقاء المكونات نظيفة (components صغيرة وقراءة)

#### أهم دالة: `cn()`

```ts
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
```

- `clsx` يجمع الكلاسات شرطياً
- `tailwind-merge` يحل تعارض tailwind (مثل `px-4` و `px-8`)

مثال:

```ts
cn('px-4 py-2', isActive && 'bg-primary', 'px-8');
// => "py-2 bg-primary px-8"
```

---

### 4) ماذا بعد Commit 3؟

بعد تجهيز UI system + Redux foundation، ننتقل في Day 2 إلى:

- Prisma
- PostgreSQL local via Docker
- Repository pattern (حقيقي)
- seeding

---
