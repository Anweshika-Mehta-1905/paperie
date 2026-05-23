# 🌸 Paperie — Pastel Stationery Shop

> A beautifully designed, pastel-themed e-commerce mini-app for students. Browse stationery, manage your cart, and check out in style.

![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react) ![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38bdf8?style=flat-square&logo=tailwindcss) ![React Router](https://img.shields.io/badge/React_Router-6-ca4245?style=flat-square&logo=reactrouter)

---

## 📸 Features

- 🛍️ **Shop Page** — Browse 8 curated student stationery products in a responsive grid
- 🛒 **Cart Page** — View added items, quantities, subtotal, shipping, and order total
- ➕ **Add to Cart** — Adds items instantly; increments quantity if already in cart
- ✕ **Remove from Cart** — Removes individual items with one click
- 🚚 **Free Shipping Banner** — Automatically applied above ₹500; upsell nudge shown below
- 🔢 **Live Cart Badge** — Navbar counter updates in real time
- 🎨 **Pastel UI** — Soft per-card color tints, teal accents, Nunito typeface, gentle shadows

---

## 🗂️ Project Structure

```
paperie/
├── index.html
├── tailwind.config.js
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx              ← App entry point (ReactDOM + BrowserRouter)
    ├── App.jsx               ← Root component: cart state + routing
    ├── index.css             ← Tailwind directives
    ├── data/
    │   └── products.js       ← Mock product array (8 items)
    ├── components/
    │   ├── Navbar.jsx        ← Sticky nav with dynamic cart badge
    │   ├── ProductCard.jsx   ← Individual product display + Add button
    │   └── CartItem.jsx      ← Cart row with quantity + Remove button
    └── pages/
        ├── ShopPage.jsx      ← "/" — Product grid listing
        └── CartPage.jsx      ← "/cart" — Cart summary + order total
```

---

## ⚙️ Tech Stack

| Tool | Purpose |
|---|---|
| **React 18** | UI library, functional components, hooks |
| **Vite** | Lightning-fast dev server & bundler |
| **Tailwind CSS 3** | Utility-first styling |
| **react-router-dom v6** | Client-side routing (`/` and `/cart`) |
| **Google Fonts — Nunito** | Rounded, friendly display typeface |

---

## 🚀 Getting Started

### Prerequisites

- Node.js `v18+`
- npm `v9+` or yarn

### Installation

```bash
# 1. Scaffold a new Vite + React project
npm create vite@latest paperie -- --template react
cd paperie

# 2. Install dependencies
npm install react-router-dom
npm install -D tailwindcss postcss autoprefixer

# 3. Initialise Tailwind
npx tailwindcss init -p
```

### Configure Tailwind

Update `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Nunito", "sans-serif"],
      },
    },
  },
  plugins: [],
};
```

Add directives to `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Add Google Font

In `index.html`, inside `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"
  rel="stylesheet"
/>
```

### Copy Source Files

Place all files from the `src/` folder (components, pages, data, App.jsx, main.jsx) into your project's `src/` directory as shown in the structure above.

### Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. 🎉

---

## 🧩 Component Reference

### `Navbar` — `src/components/Navbar.jsx`

| Prop | Type | Description |
|---|---|---|
| `cartCount` | `number` | Total quantity of items in cart; drives the badge |

Renders a sticky, frosted-glass navigation bar with the brand logo and a cart button. The red badge animates when `cartCount > 0`.

---

### `ProductCard` — `src/components/ProductCard.jsx`

| Prop | Type | Description |
|---|---|---|
| `product` | `object` | A single product from `products.js` |
| `addToCart` | `function` | Callback to add the product to cart state |
| `isInCart` | `boolean` | Toggles button label and colour when item is already added |

Displays the product emoji, category, name, description, price, and tag badge. Hover lifts the card with a subtle shadow transition.

---

### `CartItem` — `src/components/CartItem.jsx`

| Prop | Type | Description |
|---|---|---|
| `item` | `object` | Cart item (product + `quantity`) |
| `removeFromCart` | `function` | Callback to remove item by `id` |

Shows emoji, name, category, per-unit price, quantity badge, line total, and a Remove button.

---

## 📦 Mock Product Data

Located in `src/data/products.js`. Each product object has the following shape:

```js
{
  id: 1,
  name: "CAT-II Prep Ruled Notebooks",
  category: "Notebooks",
  price: 120,               // in ₹ INR
  emoji: "📓",
  description: "200 GSM ruled pages...",
  tag: "Bestseller",        // badge label
  color: "bg-rose-50",      // Tailwind card background
  accent: "text-rose-400",  // Tailwind accent colour
}
```

To add or edit products, simply modify the array in `products.js` — no other files need to change.

---

## 🔄 Data Flow

```
App.jsx  (cart state + addToCart / removeFromCart)
  │
  ├── Navbar          ← cartCount (derived from cart)
  │
  ├── ShopPage
  │     └── ProductCard ← product, addToCart, isInCart
  │
  └── CartPage
        └── CartItem    ← item, removeFromCart
```

State lives exclusively in `App.jsx` and flows **downward** through props — no external state library required.

---

## 🛣️ Routes

| Path | Page | Description |
|---|---|---|
| `/` | `ShopPage` | Responsive product grid |
| `/cart` | `CartPage` | Cart items, order summary, checkout |

Routing is handled by `react-router-dom v6` with `<BrowserRouter>` wrapping the app in `main.jsx` and `<Routes>/<Route>` defined in `App.jsx`.

---

## 🎨 Design Tokens

| Token | Value | Usage |
|---|---|---|
| Background | `stone-50` / `#fafaf8` | App background |
| Card | `white` | Cart item cards |
| Primary accent | `teal-200 / teal-300` | Buttons, links, free shipping |
| Danger | `rose-400` | Cart badge, Remove button |
| Text primary | `stone-700` / `#292524` | Headings, prices |
| Text muted | `stone-400` / `#a8a29e` | Descriptions, categories |
| Border radius | `rounded-2xl` / `20px` | Cards, buttons |
| Font | Nunito 700/800/900 | All text |

---

## 🙌 Acknowledgements

Built as a frontend mini-project demonstrating React fundamentals: component composition, `useState`, unidirectional data flow, props, and `react-router-dom` routing — wrapped in a pastel aesthetic made for students.

---

*Made with 🌸 and way too many sticky notes.*
