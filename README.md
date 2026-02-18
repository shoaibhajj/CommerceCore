# CommerceCore

> A modern, enterprise-grade e-commerce CMS and Product Management Platform built with Next.js 15, Prisma, Redux Toolkit, and shadcn/ui.

---

## 🧭 Project Vision

CommerceCore is a full-stack e-commerce platform designed with two layers:

1. **Public Storefront** – A customer-facing product browsing experience with advanced filtering, search, cart, and wishlist.
2. **Admin CMS** – A full content management system that controls products, categories, site settings (name, logo, colors), and users.

### What Makes This Different

- **No fake data** – All data is persisted in a real PostgreSQL database via Prisma ORM.
- **CMS-driven UI** – Site name, logo, and theme colors are stored in the database and applied dynamically.
- **Scalable architecture** – Designed to grow: future modules include orders, payments, coupons, and analytics.
- **Senior-level patterns** – Repository Pattern, Service Layer, Feature-based structure, Type-safety end-to-end.

---

## 🗺️ Development Roadmap

This project is built in 8 structured days, each resulting in clean, atomic commits.

| Day | Focus                     | Key Commits                                        |
| --- | ------------------------- | -------------------------------------------------- |
| 1   | Foundation & Architecture | Next.js setup, Redux, shadcn, Layout               |
| 2   | Database Layer            | Prisma schema, Docker, Repository Pattern, Seed    |
| 3   | API Layer                 | Route Handlers, Service Layer, RTK Query endpoints |
| 4   | Public Frontend           | Product grid, Filters (nuqs), Product details      |
| 5   | Cart & Wishlist           | Redux slices, Cart drawer, Wishlist persistence    |
| 6   | Admin CMS – Products      | DataTable, Create/Edit forms, Server Actions       |
| 7   | Admin CMS – Settings      | Site settings, Dynamic theming, Categories         |
| 8   | Polish & Deployment       | Performance, Error handling, README, Vercel        |

---

## 🛠️ Tech Stack

### Frontend

| Technology      | Version    | Purpose                                      |
| --------------- | ---------- | -------------------------------------------- |
| Next.js         | 15+        | Framework (App Router)                       |
| TypeScript      | 5+         | Type safety                                  |
| Tailwind CSS    | 4+         | Utility-first styling                        |
| shadcn/ui       | latest     | Owned UI component system                    |
| framer-motion   | latest     | Animations and transitions                   |
| Redux Toolkit   | latest     | Global client state management               |
| RTK Query       | (built-in) | Server state, caching, data fetching         |
| nuqs            | latest     | URL-synchronized state (filters, pagination) |
| React Hook Form | latest     | Form state management                        |
| Zod             | latest     | Schema validation (forms + API)              |

### Backend

| Technology             | Purpose                             |
| ---------------------- | ----------------------------------- |
| Next.js Route Handlers | REST API endpoints                  |
| Next.js Server Actions | Form mutations, CMS operations      |
| Prisma ORM             | Type-safe database client           |
| PostgreSQL             | Primary database (local via Docker) |

### Developer Experience

| Tool           | Purpose                                |
| -------------- | -------------------------------------- |
| ESLint         | Code linting (TypeScript strict rules) |
| Prettier       | Code formatting                        |
| Husky          | Git hooks runner                       |
| lint-staged    | Run linters only on staged files       |
| Docker Compose | Local PostgreSQL instance              |

---

## 🏗️ Architecture Decisions

### 1. Feature-Based Folder Structure

Instead of grouping by file type (all components together, all hooks together), we group by feature:

```
features/
├── products/
│   ├── components/     # ProductCard, ProductGrid, ProductFilters
│   ├── hooks/          # useProductFilters, useProductMutations
│   ├── services/       # productService (business logic)
│   ├── repositories/   # productRepository (DB abstraction)
│   └── types.ts
├── categories/
├── cart/
└── settings/
```

**Why?** When you work on "products", everything you need is in one place.
Scales better as the project grows. No jumping between 5 different folders to change one feature.

---

### 2. Repository Pattern

Database queries are abstracted into Repository classes.
Components and services never touch Prisma directly.

```
Component / Route Handler
        ↓
  ProductService          ← Business logic (validation, slug generation, pricing rules)
        ↓
  ProductRepository       ← Database queries only (Prisma)
        ↓
  PostgreSQL Database
```

**Why?** If we switch from PostgreSQL to MongoDB tomorrow, we only change the Repository.
Nothing else in the codebase breaks.

---

### 3. State Management Strategy

We separate state into three clear categories:

| Type         | What                                    | Tool         |
| ------------ | --------------------------------------- | ------------ |
| Server State | Products, categories, settings from DB  | RTK Query    |
| Client State | Cart items, sidebar open, active modals | Redux Slices |
| URL State    | Filters, search query, page number      | nuqs         |

**Why not use only Redux for everything?**
RTK Query is purpose-built for server state: automatic caching, background refetching,
loading/error states, and cache invalidation. Using a Redux slice for API calls means
writing all of this manually.

**Why nuqs for filters?**
Storing filters in local state means they reset on page refresh.
With nuqs, `/products?search=laptop&category=electronics` — filters survive refresh and are shareable via URL.

---

### 4. Single RTK Query API Instance (injectEndpoints pattern)

```typescript
// baseApi.ts — one createApi() call for the entire app
export const baseApi = createApi({ tagTypes: ['Products', 'Categories', 'Settings'] });

// Each feature injects its own endpoints into the shared base
export const productsApi = baseApi.injectEndpoints({ endpoints: ... });
export const categoriesApi = baseApi.injectEndpoints({ endpoints: ... });
```

**Why?** One shared cache across all features. Tag invalidation can cross features:
deleting a product can automatically trigger a category count refetch.

---

### 5. Route Groups (Next.js App Router)

```
app/
├── (public)/            → Customer storefront  →  Navbar + Footer layout
└── (admin)/             → CMS dashboard        →  Sidebar + Header layout
```

Folder names in parentheses `(public)` and `(admin)` are Route Groups.
They define different layouts but do NOT appear in the URL.

---

### 6. CMS-Driven Dynamic Theming

All design tokens are CSS variables. The admin can change them at runtime:

```typescript
// CMS settings page saves new color → applied immediately site-wide
document.documentElement.style.setProperty('--primary', newHslValue);
```

Every component using `text-primary` or `bg-primary` updates instantly with no code changes.

---

## 📁 Project Structure

```
commercecore/
├── app/
│   ├── (public)/               # Customer-facing pages
│   │   ├── layout.tsx          # Navbar + Footer wrapper
│   │   ├── page.tsx            # Homepage
│   │   └── products/[id]/      # Product details
│   ├── (admin)/                # CMS dashboard
│   │   ├── layout.tsx          # Sidebar + Header wrapper
│   │   └── dashboard/          # All admin pages
│   ├── api/                    # Route Handlers
│   │   ├── products/route.ts
│   │   └── categories/route.ts
│   ├── layout.tsx              # Root layout (fonts, metadata, providers)
│   └── providers.tsx           # Client providers (Redux, nuqs, Toaster)
│
├── components/
│   ├── ui/                     # shadcn/ui components (owned, fully editable)
│   ├── layout/                 # Navbar, AdminSidebar, AdminHeader, Footer
│   └── shared/                 # ErrorBoundary, LoadingSpinner, EmptyState
│
├── features/
│   ├── products/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── repositories/
│   │   └── types.ts
│   ├── categories/
│   ├── cart/
│   ├── wishlist/
│   └── settings/
│
├── lib/
│   ├── db.ts                   # Prisma client singleton
│   ├── utils.ts                # cn(), formatCurrency(), generateSlug()
│   └── validators/             # Zod schemas
│
├── store/
│   ├── index.ts                # configureStore
│   ├── hooks.ts                # useAppDispatch, useAppSelector (typed)
│   ├── api/
│   │   ├── baseApi.ts          # Single RTK Query instance
│   │   ├── productsApi.ts
│   │   ├── categoriesApi.ts
│   │   └── settingsApi.ts
│   └── slices/
│       ├── cartSlice.ts
│       └── uiSlice.ts
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── docker-compose.yml
├── .env.local                  # Not committed to git
├── .env.example                # Committed — template only
├── .prettierrc
├── eslint.config.mjs
└── README.md
```

---

## 📋 Commit 1 — What We Did

### `chore: initialize Next.js with TypeScript, Tailwind, ESLint, Prettier, Husky`

---

### Step 1 — Created the Next.js Application

```bash
npx create-next-app@latest commercecore
# Selected: Yes to recommended defaults
# TypeScript: Yes | Tailwind: Yes | App Router: Yes | ESLint: Yes
# Note: No src/ directory — all files live at the project root
```

**Why App Router and not Pages Router?**

App Router (Next.js 13+) is the current standard. Key advantages:

- **React Server Components (RSC)** — Components run on the server by default.
  Zero JavaScript sent to the browser for server-only components. Better performance and SEO.
- **Nested Layouts** — Each route segment can have its own layout without
  re-rendering parent layouts on navigation.
- **Server Actions** — Run server-side code directly from form `action=` props.
  No need to create an API endpoint just for a form submission.
- **Streaming** — Send parts of the UI progressively as they load using `<Suspense>`.

Pages Router is the legacy system. All new Next.js projects should use App Router.

---

### Step 2 — Installed Core Dependencies

```bash
npm install @reduxjs/toolkit react-redux
npm install nuqs
npm install zod react-hook-form @hookform/resolvers
npm install clsx tailwind-merge
npm install framer-motion
npm install lucide-react
npm install sonner
```

**Package explanations:**

- **`@reduxjs/toolkit`** — Modern Redux. Eliminates the boilerplate of classic Redux
  (no more action creators, action type constants, switch statements in reducers).
  Includes RTK Query for server state management as a built-in feature.

- **`react-redux`** — The official React binding for Redux.
  Provides `useSelector` and `useDispatch` hooks to connect components to the store.

- **`nuqs`** — Synchronizes React state with URL search parameters.
  Instead of `useState` for filters, you use `useQueryState` and the value lives in the URL.
  Result: `/products?search=laptop&category=electronics&minPrice=100`
  Filters survive page refresh. URLs are shareable. Back button works correctly.

- **`zod`** — Runtime schema validation library.
  Define the shape of your data once → get TypeScript types AND runtime validation for free.

  ```typescript
  const productSchema = z.object({ name: z.string().min(3), price: z.number().positive() });
  type Product = z.infer<typeof productSchema>; // TypeScript type auto-generated
  ```

- **`react-hook-form`** — High-performance forms for React.
  Only re-renders the specific field that changed, not the entire form component.
  Minimal re-renders = better performance in complex forms.

- **`@hookform/resolvers`** — Adapter that connects Zod schemas to React Hook Form.
  Validation runs automatically on submit or field blur using your Zod schema.

- **`clsx`** — Utility for conditionally joining CSS class names:

  ```typescript
  clsx('btn', isActive && 'btn-active', isDisabled && 'opacity-50');
  // → "btn btn-active" (when active) or "btn opacity-50" (when disabled)
  ```

- **`tailwind-merge`** — Intelligently merges Tailwind classes, resolving conflicts:

  ```typescript
  twMerge('px-4 py-2', 'px-8');
  // → "py-2 px-8"  (px-4 is overridden by px-8 — last one wins)
  // Without twMerge both px-4 and px-8 would apply — undefined behavior
  ```

- **`framer-motion`** — Production-ready animation library for React.
  Declarative API: describe the start and end state, framer handles the transition.
  Used for: sidebar open/close, cart drawer slide-in, page transitions, hover effects.

- **`lucide-react`** — Clean, consistent SVG icon library. Fully tree-shakable.
  Only the icons you import are included in the final bundle.

- **`sonner`** — Minimal toast notification library.
  One `<Toaster />` component in the root layout, then call `toast.success("Done!")` from anywhere.

---

### Step 3 — Installed Dev Dependencies

```bash
npm install -D prettier eslint-config-prettier husky lint-staged
```

- **`prettier`** — Opinionated code formatter. Takes all decisions about formatting
  (quotes, semicolons, line length) so developers never argue about style.

- **`eslint-config-prettier`** — Disables ESLint formatting rules that conflict with Prettier.
  Rule of thumb: ESLint handles code quality. Prettier handles code style. They should not overlap.

- **`husky`** — Lets you run scripts at Git lifecycle events (pre-commit, pre-push, commit-msg).
  After `npx husky init`, a `.husky/` directory is created with hook files.

- **`lint-staged`** — Runs linters only on files you have staged with `git add`.
  Critical for performance: in a large project, running ESLint on all 500 files takes 30 seconds.
  lint-staged runs it only on the 2-3 files you actually changed — takes under 1 second.

---

### Step 4 — Configured `.prettierrc`

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

- `semi: true` — Always end statements with semicolons.
- `singleQuote: true` — Use `'string'` instead of `"string"` (JS convention).
- `tabWidth: 2` — 2 spaces per indentation level (industry standard for JS/TS).
- `trailingComma: "es5"` — Add trailing commas in multi-line objects and arrays.
  Makes git diffs cleaner: adding a new item only shows one changed line, not two.
- `printWidth: 100` — Wrap lines at 100 characters (wider than default 80, fits modern screens).

---

### Step 5 — Configured ESLint (`eslint.config.mjs`)

Key rules:

```javascript
"@typescript-eslint/no-explicit-any": "warn"
```

Warns when the `any` type is used. Prevents escaping TypeScript's type system.
`any` disables all type checking for that variable — defeats the purpose of TypeScript.

```javascript
"@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }]
```

Errors on variables that are declared but never used.
Exception: variables starting with `_` (like `_unusedParam`) are ignored —
useful when a function signature requires a parameter you don't need.

```javascript
// "prettier" extended last
...compat.extends("next/core-web-vitals", "next/typescript", "prettier")
```

`prettier` config must always be LAST in the extends array.
It turns off all ESLint rules that would conflict with Prettier's formatting.

---

### Step 6 — Configured TypeScript (`tsconfig.json`)

```json
{
  "strict": true,
  "paths": { "@/*": ["./*"] }
}
```

**`strict: true`** enables a bundle of strict checks:

- `strictNullChecks` — `null` and `undefined` cannot be assigned to other types unless explicitly allowed.
  ```typescript
  let name: string = null; // ❌ Error with strict
  let name: string | null = null; // ✅ Must be explicit
  ```
- `noImplicitAny` — TypeScript errors if a variable's type cannot be inferred.
  Forces you to always be explicit about types.
- `strictFunctionTypes` — Stricter checking of function parameter types (contravariance).

**`"@/*": ["./*"]`** — Path alias mapping.

```typescript
// ❌ Without alias — relative path hell
import { Button } from '../../../components/ui/button';

// ✅ With alias — clean absolute-style import from any file
import { Button } from '@/components/ui/button';
```

The `@` maps to the project root. Works from any depth in the folder structure.

---

### Step 7 — Setup Husky + lint-staged

```bash
npx husky init
# Creates .husky/ directory and a sample pre-commit file
```

`.husky/pre-commit` content:

```bash
npx lint-staged
```

`package.json` addition:

```json
"lint-staged": {
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{json,css,md}": ["prettier --write"]
}
```

**Complete flow when you run `git commit`:**

```
git commit -m "your message"
      ↓
Husky intercepts → runs .husky/pre-commit
      ↓
lint-staged identifies which files are staged (git add'd)
      ↓
For *.ts and *.tsx files:
  1. eslint --fix   → auto-fixes what it can (unused imports, etc.)
  2. prettier --write → reformats the file
      ↓
If unfixable errors exist  → commit is BLOCKED ❌  (you must fix manually)
If everything passes       → commit proceeds ✅
```

This guarantees that broken or ugly code can never enter the git history.
Every commit in the repository is clean, formatted, and passes linting.

---

## 🔮 Future Roadmap

| Module         | Description                                               | Status     |
| -------------- | --------------------------------------------------------- | ---------- |
| Orders         | Order management, status tracking, history                | 🔜 Planned |
| Payments       | Stripe integration, checkout flow                         | 🔜 Planned |
| Coupons        | Discount codes, percentage/fixed amounts                  | 🔜 Planned |
| Analytics      | Revenue charts, top products, sales trends                | 🔜 Planned |
| Authentication | NextAuth.js with role-based access (Admin/Staff/Customer) | 🔜 Planned |
| Image Upload   | Product image management (local or Cloudinary)            | 🔜 Planned |
| Reviews        | Customer product reviews and star ratings                 | 🔜 Planned |
| Email          | Transactional emails via Resend                           | 🔜 Planned |

---

## 👨‍💻 Author

**Shoaib Hajj** – Frontend Engineer (React / Next.js)

- GitHub: [@shoaibhajj](https://github.com/shoaibhajj)
- LinkedIn: [shoaib-haj-hussen](https://www.linkedin.com/in/shoaib-haj-hussen)

---

## 📄 License

This project is built for educational and portfolio purposes.
