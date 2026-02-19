# CommerceCore — Commit 4 Notes

### Commit message

```bash
git commit -m "feat: build root layout, providers, admin sidebar, and public navbar with framer-motion"
```

---

## ما الذي فعلناه في هذا الـ Commit؟

بنينا هيكل الـ Layout الكامل للتطبيق:

- `app/providers.tsx` — طبقة الـ Client Providers
- `app/layout.tsx` — Root Layout
- `app/(public)/layout.tsx` — Layout الواجهة العامة
- `app/(admin)/layout.tsx` — Layout لوحة التحكم
- `components/layout/Navbar.tsx` — شريط التنقل العلوي
- `components/layout/AdminSidebar.tsx` — القائمة الجانبية للـ Admin
- صفحات placeholder مؤقتة

---

## 1) `app/providers.tsx` — لماذا ملف منفصل؟

### المبدأ: Server Component vs Client Component

في Next.js App Router، **كل ملف هو Server Component افتراضياً**.
Server Component = يعمل فقط على السيرفر، لا يُرسل JS للمتصفح، لا يستطيع استخدام:

- React hooks (`useState`, `useEffect`, `useContext`, ...)
- Browser APIs (`window`, `localStorage`, ...)
- Event handlers (`onClick`, ...)

للتحويل إلى Client Component نضيف في أول الملف:

```ts
'use client';
```

### لماذا لا نجعل `layout.tsx` نفسه `'use client'`؟

لأن **Root Layout مسؤول عن كل صفحة** في التطبيق.
إذا جعلناه Client Component:

- كل الصفحات ستصبح Client Components تلقائياً.
- لن تستفيد من Server Components مطلقاً.
- ستخسر: أداء، SEO، server-side rendering.

**الحل الاحترافي:**

```
layout.tsx (Server Component ✅)
    └── <Providers> (Client Component — معزول)
            └── باقي محتوى الصفحة
```

كل Provider يحتاج `useContext` داخلياً (Redux Provider, NuqsAdapter).
نضعهم في `providers.tsx` كـ Client Component ونستورده من layout.

### الكود:

```tsx
'use client';

import { Provider as ReduxProvider } from 'react-redux';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { Toaster } from 'sonner';
import { store } from '@/store';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider store={store}>
      <NuqsAdapter>
        {children}
        <Toaster position="bottom-right" richColors />
      </NuqsAdapter>
    </ReduxProvider>
  );
}
```

#### شرح كل Provider:

**`ReduxProvider`**

- يجعل Redux store متاحاً لكل component في الشجرة.
- بدونه: `useAppSelector` و `useAppDispatch` لن يعملا.
- يستخدم React Context داخلياً لهذا هو Client Component.

**`NuqsAdapter`**

- nuqs يقرأ ويكتب URL search params.
- الـ adapter هو bridge بين nuqs وآلية routing في Next.js App Router.
- بدونه: `useQueryState()` لن يتزامن مع URL بشكل صحيح.
- يوجد adapters مختلفة حسب framework:
  ```
  nuqs/adapters/next/app    ← App Router
  nuqs/adapters/next/pages  ← Pages Router
  nuqs/adapters/react-router ← React Router
  ```

**`Toaster`**

- من مكتبة `sonner`.
- يضعه هنا مرة واحدة فقط في مكان عالٍ.
- بعدها من أي مكان في التطبيق تستطيع كتابة:
  ```ts
  toast.success('Product created!');
  toast.error('Something went wrong.');
  ```

---

## 2) `app/layout.tsx` — Root Layout

```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    default: 'CommerceCore',
    template: '%s | CommerceCore',
  },
  description: 'Modern e-commerce management platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### شرح القرارات:

#### `next/font/google` (Self-hosted fonts)

الطريقة القديمة:

```html
<link href="https://fonts.googleapis.com/css2?family=Inter" />
```

المشاكل:

- طلب HTTP إضافي عند كل page load.
- يخضع للـ GDPR (بيانات المستخدمين ترسل لـ Google).
- قد يكون بطيئاً.

طريقة Next.js `next/font/google`:

- Font ينزّل تلقائياً أثناء `npm run build`.
- يُخدَّم من نفس domain تطبيقك.
- لا خارجية، لا طلبات HTTP إضافية = أسرع.

```ts
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter', // CSS variable اسمه
});
```

ثم نستخدمه:

```tsx
<body className={`${inter.variable} font-sans`}>
```

- `inter.variable` تضيف CSS variable `--font-inter` على الـ body.
- `font-sans` في Tailwind يستخدم `var(--font-sans)` — نخبر Tailwind أن `--font-sans` = `--font-inter` في `tailwind.config`.

#### `metadata.title.template`

```ts
title: {
  default: 'CommerceCore',
  template: '%s | CommerceCore',
}
```

هذا نظام ذكي لعناوين الصفحات:

- في أي صفحة داخلية تكتب:
  ```ts
  export const metadata = { title: 'Products' };
  ```
- يُعرض تلقائياً كـ: `Products | CommerceCore`
- الـ `%s` هو placeholder لاسم الصفحة.

#### `suppressHydrationWarning`

```tsx
<html lang="en" suppressHydrationWarning>
```

عندما يشتغل Next.js:

1. السيرفر يُرسل HTML.
2. المتصفح يُحمّل React ويقوم بـ hydration (تحويل HTML لـ React).

أحياناً browser extensions مثل dark mode extensions أو password managers
تضيف attributes على `<html>` أو `<body>` بعد ما يرسله السيرفر.
هذا يسبب warning في React لأن ما ولّده السيرفر يختلف عما يرى المتصفح.

`suppressHydrationWarning` يوقف هذا الـ warning بشكل مقصود ومحدود فقط على هذا العنصر.

---

## 3) Route Groups — `(public)` و `(admin)`

### مفهوم Route Groups

```
app/
├── (public)/
│   ├── layout.tsx     ← Layout للواجهة العامة فقط
│   └── page.tsx       ← URL: /
├── (admin)/
│   ├── layout.tsx     ← Layout للـ admin فقط
│   └── dashboard/
│       └── page.tsx   ← URL: /dashboard
```

الأقواس `(public)` تجعل الـ folder **Route Group**:

- لا تظهر في الـ URL.
- تؤثر فقط على الـ layout المطبّق.

### لماذا نحتاج Route Groups؟

لدينا **شكلان مختلفان كلياً**:

**الواجهة العامة:**

```
┌────────────────────────────┐
│         Navbar             │
├────────────────────────────┤
│                            │
│         Content            │
│                            │
├────────────────────────────┤
│         Footer             │
└────────────────────────────┘
```

**لوحة الـ Admin:**

```
┌────────┬───────────────────┐
│        │    Admin Header   │
│        ├───────────────────┤
│Sidebar │                   │
│        │    Content        │
│        │                   │
└────────┴───────────────────┘
```

**بدون Route Groups** كنا سنكتب هذا في layout واحد:

```tsx
export default function Layout({ children }) {
  const isAdmin = usePathname().startsWith('/dashboard');
  return isAdmin ? (
    <div>
      <Sidebar />
      <main>{children}</main>
    </div>
  ) : (
    <div>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
```

هذا سيء لأن:

- Layout معقد.
- كل navigation يُعيد تقييم الـ condition.
- يكسر Server Component (يحتاج `usePathname` → Client Component).

**مع Route Groups** كل section له layout نظيف منفصل تماماً.

### `app/(public)/layout.tsx`

```tsx
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
```

`flex-1` على `<main>` يجعله يملأ المساحة المتبقية بين Navbar والـ Footer.
النتيجة: Footer دائماً في الأسفل حتى مع محتوى قصير.

### `app/(admin)/layout.tsx`

```tsx
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminHeader } from '@/components/layout/AdminHeader';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-muted/10">
      <AdminSidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
```

- `h-screen overflow-hidden` — Layout يملأ الشاشة كاملة ولا scroll على الـ root.
- `overflow-y-auto` فقط على `<main>` — Sidebar وHeader ثابتان، المحتوى هو الذي يتمرر.

---

## 4) `components/layout/Navbar.tsx`

```tsx
'use client';
```

Navbar يحتاج `'use client'` لأنه يستخدم:

- `useAppSelector` (React hook)
- `useAppDispatch` (React hook)
- `onClick` event handler

### Cart Badge مع framer-motion

```tsx
{
  cartCount > 0 && (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center
               rounded-full bg-primary text-xs text-primary-foreground"
    >
      {cartCount}
    </motion.span>
  );
}
```

شرح الـ animation:

- `initial={{ scale: 0 }}` — Badge يبدأ غير مرئي (حجمه 0).
- `animate={{ scale: 1 }}` — ينمو إلى حجمه الطبيعي.
- framer يتولى كل الـ easing/timing تلقائياً.

النتيجة: عند إضافة أول item للـ cart، badge يظهر بـ pop animation بدل ما يظهر فجأة.

### لماذا نستخدم `useAppSelector(selectCartItemCount)` وليس حساب مباشر؟

```tsx
// ❌ سيء — يعيد الحساب على كل render للـ Navbar
const cartCount = useAppSelector((state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
);

// ✅ جيد — يعيد الحساب فقط عندما تتغير cart.items (memoized selector)
const cartCount = useAppSelector(selectCartItemCount);
```

`selectCartItemCount` هو memoized selector أنشأناه في cartSlice في Commit 2.
Navbar يُعاد render كثيراً (scroll events, parent re-renders...).
بدون memoization: `reduce()` يعمل في كل مرة.
مع memoization: يعمل فقط عند تغيير cart.

### Sticky Navbar مع Glassmorphism effect

```tsx
<header className="sticky top-0 z-50 w-full border-b
  bg-background/95 backdrop-blur
  supports-[backdrop-filter]:bg-background/60">
```

- `sticky top-0 z-50` — يبقى في الأعلى عند الـ scroll، فوق كل عناصر الصفحة.
- `bg-background/95` — خلفية شبه شفافة (95% opacity).
- `backdrop-blur` — ضبابية للمحتوى خلف الـ header.
- `supports-[backdrop-filter]:bg-background/60` — إذا المتصفح يدعم backdrop-filter
  يزيد الشفافية لـ 60% لأن الـ blur سيعوّض.
  إذا لا يدعمه: يبقى 95% (fallback).

---

## 5) `components/layout/AdminSidebar.tsx`

### Navigation Config Array (مبدأ Data-Driven UI)

```ts
const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Products', href: '/dashboard/products', icon: Package },
  { label: 'Categories', href: '/dashboard/categories', icon: Tag },
  { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Users', href: '/dashboard/users', icon: Users },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
] as const;
```

بدل كتابة JSX لكل nav item بشكل منفصل، نعرّف البيانات في array ثم نعملها `.map()`.

**لماذا هذا أفضل؟**

❌ الطريقة القديمة:

```tsx
<Link href="/dashboard">Dashboard</Link>
<Link href="/dashboard/products">Products</Link>
<Link href="/dashboard/categories">Categories</Link>
// ... إلخ
```

إضافة section جديد يعني تعديل JSX.

✅ الطريقة الاحترافية:

```tsx
{
  NAV_ITEMS.map((item) => <NavItem key={item.href} {...item} />);
}
```

إضافة section جديد = إضافة سطر واحد في `NAV_ITEMS` array. لا لمس للـ JSX.

### `as const` لماذا؟

```ts
const NAV_ITEMS = [ ... ] as const;
```

بدون `as const`: TypeScript يعتبر `href` نوعه `string` (عام).
مع `as const`: `href` نوعه هو القيمة المحددة `'/dashboard'` (literal type).
هذا يعطي type safety أقوى.

### Active State Detection

```ts
const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
```

لماذا السطر الثاني؟

فقط `pathname === item.href` لا يكفي:

- أنت على صفحة `/dashboard/products/new`
- `pathname === '/dashboard/products'` ← false
- لن يُعلَّم Products كـ active!

مع `pathname.startsWith('/dashboard/products/')`:

- `'/dashboard/products/new'.startsWith('/dashboard/products/')` ← true ✅
- Products تبقى active على كل sub-pages.

### `layoutId` — Shared Layout Animation

```tsx
{
  isActive && (
    <motion.div
      layoutId="sidebar-active"
      className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-foreground"
    />
  );
}
```

هذه من أقوى ميزات framer-motion.

**الفكرة:**
عندما تعطي أكثر من عنصر نفس `layoutId`، framer-motion يعاملهم كأنهم نفس العنصر المتحرك.

**ما يحدث:**

- أنت في Products → النقطة تظهر عند Products.
- تنقر على Categories → النقطة "تنزلق" smoothly لـ Categories.
- فعلياً: النقطة القديمة تختفي، الجديدة تظهر، لكن framer يعمل transition بينهما.

بدون `layoutId`: النقطة تختفي وتظهر فجأة.
مع `layoutId`: انتقال سلس احترافي بسطر واحد.

### Animated Sidebar Width

```tsx
<motion.aside
  animate={{ width: isSidebarOpen ? 280 : 0 }}
  transition={{ duration: 0.2, ease: 'easeInOut' }}
>
```

- يقرأ `isSidebarOpen` من Redux `uiSlice`.
- عند toggle الـ sidebar (من AdminHeader أو keyboard shortcut مستقبلاً)، يتغير الـ width بـ animation.
- `overflow-hidden` ضروري هنا لإخفاء المحتوى عند collapse بدل ما يتجاوز حدود الـ aside.

---

## 6) Placeholder Pages

أنشأنا صفحات مؤقتة كـ placeholders:

**`app/(public)/page.tsx`**

```tsx
export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold">Welcome to CommerceCore</h1>
      <p className="mt-4 text-muted-foreground">Products coming in Day 4...</p>
    </div>
  );
}
```

**`app/(admin)/dashboard/page.tsx`**

```tsx
export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="text-muted-foreground">Analytics coming in Day 7...</p>
    </div>
  );
}
```

**لماذا Placeholder Pages؟**

- نريد تشغيل `pnpm dev` والتحقق أن الـ layout يعمل بشكل صحيح.
- بدون page: Next.js سيعطي 404.
- Placeholder يجعل الـ commit كاملاً وقابلاً للتشغيل في كل مرحلة.

---

## الصورة الكاملة بعد Commit 4

```
Request to /products
        ↓
app/layout.tsx (Server Component)
  → يحمّل Providers (Client: Redux, nuqs, Toaster)
        ↓
app/(public)/layout.tsx (Server Component)
  → يحمّل Navbar (Client: connected to Redux store)
  → يحمّل Footer
        ↓
app/(public)/products/page.tsx
  → المحتوى الفعلي

Request to /dashboard
        ↓
app/layout.tsx (نفسه)
        ↓
app/(admin)/layout.tsx (Server Component)
  → يحمّل AdminSidebar (Client: reads ui state from Redux)
  → يحمّل AdminHeader (Client: toggles sidebar)
        ↓
app/(admin)/dashboard/page.tsx
```

كل جزء معزول، منظّم، وسهل التوسع مستقبلاً.

---
