/* =========================================================
   chatbot.js — the brain of "Volt", the Voltix assistant.
   It works completely offline: it reads what the customer
   types, looks for keywords and replies from the answers
   written below. Product suggestions come from products.js.
   getReply(text, info) gets the cart / user / orders in "info".
   ========================================================= */

import { products } from "../data/products";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE, categoryName, formatPrice } from "./helpers";
import { getOrders, orderStatus, orderEta } from "./server";

export const quickQuestions = [
  "Best phones under ₹30,000",
  "Track my order",
  "Shipping & delivery",
  "Returns policy",
  "Offers & promo codes"
];

/* info = { user, orders (this user's orders), totals, cartCount } */
export function getReply(text, info) {
  const t = text.toLowerCase();
  function has(regex) { return regex.test(t); }

  // order tracking (order ids look like VX12345678)
  const idMatch = text.match(/VX\d{6,}/i);
  if (idMatch || has(/\b(track|where is|order status|my orders?|delivery status)\b/)) {
    if (idMatch) {
      const all = getOrders();
      let order = null;
      for (let i = 0; i < all.length; i++) {
        if (all[i].id.toLowerCase() === idMatch[0].toLowerCase()) order = all[i];
      }
      if (!order) return { text: "I couldn't find an order with ID " + idMatch[0].toUpperCase() + ". Please check the ID — it looks like VX12345678." };
      return { text: "Order **" + order.id + "**: " + orderStatus(order) + ".\nPlaced on " + new Date(order.date).toLocaleDateString("en-IN") + ", expected by " + orderEta(order) + ". Total " + formatPrice(order.total) + " (" + order.payment + ")." };
    }
    if (!info.user) return { text: "Please log in first so I can look up your orders, or send me your order ID (for example VX12345678)." };
    if (info.orders.length === 0) return { text: "You haven't placed any orders yet. Once you do, I can track them for you here." };
    const lines = [];
    const latest = info.orders.slice(0, 3);
    for (let i = 0; i < latest.length; i++) {
      lines.push("• **" + latest[i].id + "** — " + orderStatus(latest[i]) + " (by " + orderEta(latest[i]) + ")");
    }
    return { text: "Your latest orders:\n" + lines.join("\n") };
  }

  if (has(/\b(hi|hello|hey|namaste|good (morning|evening|afternoon))\b/) && t.length < 25) return { text: "Hello! 👋 Looking for a gadget, or need help with an order?" };
  if (has(/\b(thanks|thank you|thx|great|awesome)\b/) && t.length < 30) return { text: "You're welcome! Anything else I can help with?" };
  if (has(/\b(ship|shipping|delivery|deliver|dispatch)\b/)) {
    return { text: "🚚 Shipping is **free above " + formatPrice(FREE_SHIPPING_ABOVE) + "**, otherwise " + formatPrice(SHIPPING_FEE) + ". Orders placed before 2 PM are dispatched the same day. Delivery takes about 2–3 days in metro cities and 4–6 days elsewhere. Enter your pincode on any product page to see the exact date." };
  }
  if (has(/\b(return|refund|replace|exchange|cancel)\b/)) {
    return { text: "↩️ You get **7 days** for easy returns on unused items in their original packaging. Refunds go back to your original payment method within 5–7 working days after pickup. To cancel before dispatch, contact support with your order ID." };
  }
  if (has(/\b(pay|payment|upi|card|cod|cash on delivery|emi)\b/)) {
    return { text: "💳 We accept UPI, credit/debit cards and Cash on Delivery. Prices include GST and you get a GST invoice with every order." };
  }
  if (has(/\b(offer|offers|promo|coupon|discount|deal|code)\b/)) {
    return { text: "🎁 Active codes:\n• **VOLTIX10** — 10% off\n• **WELCOME500** — ₹500 off above ₹5,000\n• **FREESHIP** — free shipping\nApply them in your cart. See the Flash deals link in the menu for today's discounts." };
  }
  if (has(/\b(warranty|guarantee)\b/)) return { text: "All products carry the brand's official India warranty (usually 1 year). Warranty details are listed on each product page." };
  if (has(/\b(contact|support|human|agent|call|phone|email|complaint)\b/)) {
    return { text: "You can reach our team at **support@voltix.in** or call **1800-123-4567** (10 AM – 7 PM, Mon–Sat)." };
  }
  if (has(/\b(cart|basket)\b/) && has(/\b(what|show|my|total|how much)\b/)) {
    const t2 = info.totals;
    if (t2.cart.length === 0) return { text: "Your cart is empty right now." };
    const lines = [];
    for (let i = 0; i < t2.cart.length; i++) {
      const item = t2.cart[i];
      lines.push("• " + item.name + " × " + item.qty + " — " + formatPrice(item.price * item.qty));
    }
    return { text: "Your cart has " + info.cartCount + " item(s):\n" + lines.join("\n") + "\nTotal: **" + formatPrice(t2.total) + "**." };
  }

  const found = findProductsFor(text);
  if (found) return found;

  return { text: "Sorry, I didn't quite get that. I can help with:\n• Finding products (try \"laptops under ₹60,000\")\n• Tracking an order\n• Shipping, returns, payments and offers\nOr email support@voltix.in for anything else." };
}

/* reads a budget like "under 30000", "below 30k", "under 1 lakh" */
function readBudget(t) {
  function toNumber(n, unit) {
    let v = parseFloat(String(n).replace(/,/g, ""));
    unit = (unit || "").toLowerCase();
    if (unit === "k" || unit === "thousand") v *= 1000;
    else if (unit) v *= 100000;
    return v || 0;
  }
  const unit = "(?:\\s*(k|thousand|lakh|lac|l)\\b)?";
  const money = "\\s*(?:rs\\.?|inr|₹)?\\s*([\\d,.]+)" + unit;
  let max = 0, min = 0, m;
  m = t.match(new RegExp("(?:under|below|less than|within|upto|up to|max|budget(?: of)?|<)" + money, "i"));
  if (m) max = toNumber(m[1], m[2]);
  m = t.match(new RegExp("(?:above|over|more than|at least|min|>)" + money, "i"));
  if (m) min = toNumber(m[1], m[2]);
  return { min: min, max: max };
}

/* suggests products when the customer mentions a category, brand or budget */
function findProductsFor(text) {
  const t = text.toLowerCase();
  const categoryWords = [
    ["smartphones", /phone|mobile|smartphone|iphone|galaxy|android/],
    ["computers", /laptop|macbook|notebook|computer|tablet|ipad/],
    ["audio", /headphone|earphone|earbud|airpod|speaker|audio|sound|music/],
    ["wearables", /watch|band|wearable|fitness/],
    ["gaming", /gaming|game|console|controller|headset/],
    ["accessories", /keyboard|mouse|charger|cable|accessor/]
  ];
  let cat = null;
  for (let i = 0; i < categoryWords.length; i++) {
    if (!cat && categoryWords[i][1].test(t)) cat = categoryWords[i][0];
  }

  const budget = readBudget(text);
  let brand = null;
  for (let i = 0; i < products.length; i++) {
    if (!brand && t.indexOf(products[i].brand.toLowerCase()) !== -1) brand = products[i].brand;
  }
  const wantsHelp = /\b(show|find|recommend|suggest|best|cheap|cheapest|budget|buy|looking|need|want|which|top|good)\b/.test(t);

  if (!cat && !brand && !(wantsHelp && (budget.min || budget.max))) return null;

  const list = [];
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    if (cat && p.cat !== cat) continue;
    if (brand && p.brand !== brand) continue;
    if (budget.max && p.price > budget.max) continue;
    if (budget.min && p.price < budget.min) continue;
    list.push(p);
  }
  if (list.length === 0) {
    return { text: "I couldn't find " + (brand || (cat ? categoryName(cat).toLowerCase() : "products")) + (budget.max ? " under " + formatPrice(budget.max) : "") + (budget.min ? " above " + formatPrice(budget.min) : "") + " right now. Try a higher budget or a different category." };
  }
  if (/cheap|lowest|budget/.test(t)) list.sort(function (a, b) { return a.price - b.price; });
  else list.sort(function (a, b) { return b.rating - a.rating; });

  const top = list.slice(0, 4);
  const ids = [];
  for (let i = 0; i < top.length; i++) ids.push(top[i].id);
  return {
    text: "Here " + (top.length === 1 ? "is the top pick" : "are my top picks") + (cat ? " in " + categoryName(cat) : "") + (brand ? " from " + brand : "") +
      (budget.max ? " under " + formatPrice(budget.max) : "") + (budget.min ? " above " + formatPrice(budget.min) : "") + ":",
    products: ids
  };
}
