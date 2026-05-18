import express from "express";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(cors());
app.use(express.json());

// ─── IN-MEMORY DATABASE ──────────────────────────────────────
const products = [
  { id: 1, name: "CAT-II Prep Ruled Notebooks", category: "Notebooks", price: 120, emoji: "📓", description: "200 GSM ruled pages, thread-bound, with index tabs for each subject unit.", tag: "Bestseller", color: "#fff1f2", accent: "#fb7185", stock: 48 },
  { id: 2, name: "Pastel Gel Pen Set (12 Colors)", category: "Pens", price: 199, emoji: "🖊️", description: "Smooth 0.5mm ink in 12 dreamy pastel shades. Perfect for notes & doodling.", tag: "New", color: "#f5f3ff", accent: "#a78bfa", stock: 32 },
  { id: 3, name: "Sticky Notes Variety Pack", category: "Notes", price: 89, emoji: "🗒️", description: "6 pastel shades, 4 sizes. 600 sheets total. Repositionable & acid-free.", tag: "Value Pack", color: "#fefce8", accent: "#facc15", stock: 85 },
  { id: 4, name: "Aesthetic Highlighter Set", category: "Highlighters", price: 149, emoji: "✏️", description: "8 dual-tip chisel & fine markers. Mildliner-style pastel & vivid tones.", tag: "Fan Fave", color: "#f0fdfa", accent: "#2dd4bf", stock: 60 },
  { id: 5, name: "Kraft Paper Desk Organizer", category: "Accessories", price: 249, emoji: "🗂️", description: "Eco-friendly 5-slot organizer for pens, scissors, rulers, and sticky pads.", tag: "Eco", color: "#fffbeb", accent: "#f59e0b", stock: 20 },
  { id: 6, name: "Study Planner — Semester Edition", category: "Planners", price: 179, emoji: "📅", description: "Weekly + monthly layouts with habit tracker, goal log, and doodle margins.", tag: "Limited", color: "#f0f9ff", accent: "#38bdf8", stock: 15 },
  { id: 7, name: "Washi Tape Collection (10 Rolls)", category: "Crafts", price: 129, emoji: "🎀", description: "Floral, geometric & solid pastel patterns. 10 m per roll. Easy to reposition.", tag: "Craft Pick", color: "#fdf2f8", accent: "#f472b6", stock: 40 },
  { id: 8, name: "Index Card Flash Card Set", category: "Study Aids", price: 59, emoji: "🃏", description: "200 ruled index cards in 5 pastel colors with a snap-close storage ring.", tag: "Study", color: "#f7fee7", accent: "#84cc16", stock: 75 },
];

// Sessions store: sessionId → { items: [{productId, quantity}] }
const sessions = {};

// Orders store
const orders = [];

// ─── HELPERS ─────────────────────────────────────────────────
function getOrCreateSession(sessionId) {
  if (!sessions[sessionId]) {
    sessions[sessionId] = { items: [] };
  }
  return sessions[sessionId];
}

function buildCartResponse(session) {
  const items = session.items.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...product, quantity: item.quantity };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 49;
  return { items, subtotal, shipping, total: subtotal + shipping, itemCount: items.reduce((s, i) => s + i.quantity, 0) };
}

// ─── PRODUCTS ────────────────────────────────────────────────

// GET /api/products — list all products (with optional ?category= filter)
app.get("/api/products", (req, res) => {
  const { category, search } = req.query;
  let result = [...products];
  if (category) result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
  res.json({ products: result, total: result.length });
});

// GET /api/products/:id
app.get("/api/products/:id", (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// GET /api/categories
app.get("/api/categories", (req, res) => {
  const categories = [...new Set(products.map(p => p.category))];
  res.json({ categories });
});

// ─── CART ────────────────────────────────────────────────────

// GET /api/cart — get current cart
app.get("/api/cart", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });
  const session = getOrCreateSession(sessionId);
  res.json(buildCartResponse(session));
});

// POST /api/cart/add — add item to cart
app.post("/api/cart/add", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });
  const { productId, quantity = 1 } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const session = getOrCreateSession(sessionId);
  const existing = session.items.find(i => i.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    session.items.push({ productId, quantity });
  }
  res.json(buildCartResponse(session));
});

// PUT /api/cart/update — update item quantity
app.put("/api/cart/update", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });
  const { productId, quantity } = req.body;

  const session = getOrCreateSession(sessionId);
  if (quantity <= 0) {
    session.items = session.items.filter(i => i.productId !== productId);
  } else {
    const item = session.items.find(i => i.productId === productId);
    if (item) item.quantity = quantity;
  }
  res.json(buildCartResponse(session));
});

// DELETE /api/cart/remove/:productId
app.delete("/api/cart/remove/:productId", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });

  const session = getOrCreateSession(sessionId);
  session.items = session.items.filter(i => i.productId !== parseInt(req.params.productId));
  res.json(buildCartResponse(session));
});

// DELETE /api/cart/clear
app.delete("/api/cart/clear", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });
  const session = getOrCreateSession(sessionId);
  session.items = [];
  res.json(buildCartResponse(session));
});

// ─── ORDERS ──────────────────────────────────────────────────

// POST /api/orders — place an order
app.post("/api/orders", (req, res) => {
  const sessionId = req.headers["x-session-id"];
  if (!sessionId) return res.status(400).json({ error: "Missing X-Session-Id header" });

  const { name, email, address, phone } = req.body;
  if (!name || !email || !address) {
    return res.status(400).json({ error: "name, email, and address are required" });
  }

  const session = getOrCreateSession(sessionId);
  if (session.items.length === 0) {
    return res.status(400).json({ error: "Cart is empty" });
  }

  const cart = buildCartResponse(session);
  const order = {
    id: uuidv4().slice(0, 8).toUpperCase(),
    sessionId,
    customer: { name, email, address, phone },
    items: cart.items,
    subtotal: cart.subtotal,
    shipping: cart.shipping,
    total: cart.total,
    status: "confirmed",
    placedAt: new Date().toISOString(),
  };

  orders.push(order);
  session.items = []; // Clear cart after order

  res.status(201).json({ message: "Order placed successfully!", order });
});

// GET /api/orders/:id — get order details
app.get("/api/orders/:id", (req, res) => {
  const order = orders.find(o => o.id === req.params.id.toUpperCase());
  if (!order) return res.status(404).json({ error: "Order not found" });
  res.json(order);
});

// ─── HEALTH ──────────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

// ─── START ───────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🌸 Paperie API running on http://localhost:${PORT}`));
