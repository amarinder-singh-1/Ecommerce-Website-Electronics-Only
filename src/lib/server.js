/* =====================================================================
   server.js — totals, orders, login helpers and the "fake server"
   PROMISES. A real shop would call a server for data, payments and
   delivery dates. These functions return Promises that behave like
   those server calls: they take a moment, then either resolve
   (success) or reject (failure).
   ===================================================================== */

import { products } from "../data/products";
import {
  FREE_SHIPPING_ABOVE, SHIPPING_FEE, GST_RATE, PROMO_CODES,
  getData, saveData, findProduct, delay
} from "./helpers";

/* works out subtotal, discount, shipping, total */
export function getTotals(cart, code) {
  const promo = PROMO_CODES[code];
  let subtotal = 0;
  for (let i = 0; i < cart.length; i++) {
    subtotal += cart[i].price * cart[i].qty;
  }

  let shipping = 0;
  if (subtotal > 0 && subtotal < FREE_SHIPPING_ABOVE) shipping = SHIPPING_FEE;
  let discount = 0;
  let promoWorks = false;
  let promoMessage = "";

  if (promo) {
    if (promo.type === "percent") {
      discount = Math.round(subtotal * promo.value / 100);
      promoWorks = true;
    }
    if (promo.type === "flat") {
      if (subtotal >= promo.min) {
        discount = promo.value;
        promoWorks = true;
      } else {
        promoMessage = "Add items worth ₹" + promo.min.toLocaleString("en-IN") + " to use " + code;
      }
    }
    if (promo.type === "shipping") {
      shipping = 0;
      promoWorks = true;
    }
  }
  const total = Math.max(0, subtotal - discount + shipping);
  const gst = Math.round(total - total / (1 + GST_RATE));
  return {
    cart: cart, subtotal: subtotal, discount: discount, shipping: shipping, total: total, gst: gst,
    code: code, promoWorks: promoWorks, promoMessage: promoMessage,
    toFree: Math.max(0, FREE_SHIPPING_ABOVE - subtotal)
  };
}

/* ---------- login system (no server yet, users are kept in localStorage) ---------- */

export function getUsers() {
  return getData("voltix_users", []);
}

export function getCurrentUser() {
  let email = getData("voltix_session", null);
  if (!email) {
    try {
      email = JSON.parse(sessionStorage.getItem("voltix_session") || "null");
    } catch (e) {
      email = null;
    }
  }
  if (!email) return null;
  const users = getUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) return users[i];
  }
  return null;
}

async function hashPassword(text) {
  if (window.crypto && crypto.subtle) {
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const bytes = Array.from(new Uint8Array(buffer));
    let out = "";
    for (let i = 0; i < bytes.length; i++) {
      out += bytes[i].toString(16).padStart(2, "0");
    }
    return out;
  }
  let h = 5381;                                   // simple fallback hash
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  }
  return "x" + h.toString(16);
}

export async function signUp(first, last, email, password) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) {
      throw new Error("An account with this email already exists. Try logging in.");
    }
  }
  const salt = Math.random().toString(36).slice(2);
  users.push({ first: first.trim(), last: last.trim(), email: email, salt: salt, hash: await hashPassword(salt + password) });
  saveData("voltix_users", users);
  sessionStorage.setItem("voltix_session", JSON.stringify(email));
}

export async function logIn(email, password, remember) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  let user = null;
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === email) user = users[i];
  }
  if (!user || user.hash !== await hashPassword(user.salt + password)) {
    throw new Error("Incorrect email or password.");
  }
  localStorage.removeItem("voltix_session");
  sessionStorage.removeItem("voltix_session");
  if (remember) saveData("voltix_session", email);
  else sessionStorage.setItem("voltix_session", JSON.stringify(email));
}

export function logOut() {
  localStorage.removeItem("voltix_session");
  sessionStorage.removeItem("voltix_session");
}

/* ---------- orders placed at checkout ---------- */

export function getOrders() {
  return getData("voltix_orders", []);
}

export function myOrders(user) {
  const result = [];
  const all = getOrders();
  for (let i = 0; i < all.length; i++) {
    if (user && all[i].email === user.email) result.push(all[i]);
  }
  result.sort(function (a, b) { return b.date - a.date; });
  return result;
}

export function orderStatus(order) {
  const hours = (Date.now() - order.date) / 3600000;
  if (hours < 2) return "Order confirmed";
  if (hours < 24) return "Packed and ready to ship";
  if (hours < 48) return "Shipped";
  if (hours < 72) return "Out for delivery";
  return "Delivered";
}

export function orderEta(order) {
  return new Date(order.date + 3 * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/* ---------- the fake server (Promises) ---------- */

/* "download" the product list (resolves with the products array) */
export function loadProducts() {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (Array.isArray(products) && products.length) resolve(products);
      else reject(new Error("The product list could not be loaded."));
    }, 350);
  });
}

/* reject if the promise takes longer than `ms` — Promise.race, first one to finish wins */
export function withTimeout(promise, ms) {
  const timer = new Promise(function (resolve, reject) {
    setTimeout(function () {
      reject(new Error("The request took too long. Please try again."));
    }, ms);
  });
  return Promise.race([promise, timer]);
}

/* check every cart line is still in stock */
function verifyStock(cart) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      let bad = null;
      for (let i = 0; i < cart.length; i++) {
        const p = findProduct(cart[i].id);
        if (!p || cart[i].qty > p.stock) bad = cart[i];
      }
      if (bad) reject(new Error(bad.name + " is not available in that quantity."));
      else resolve(true);
    }, 500);
  });
}

/* pretend to talk to a payment provider */
function processPayment(method, amount) {
  return delay(1100).then(function () {
    return { ref: "PAY" + String(Date.now()).slice(-6), method: method, amount: amount };
  });
}

/* stock check and payment run at the same time; the order is created only if BOTH succeed.
   The caller clears the cart afterwards. */
export function placeOrder(user, method, cart, code) {
  const t = getTotals(cart, code);
  if (!t.cart.length) return Promise.reject(new Error("Your cart is empty."));
  return Promise.all([verifyStock(t.cart), processPayment(method, t.total)]).then(function (results) {
    const payment = results[1];
    const items = [];
    for (let i = 0; i < t.cart.length; i++) {
      const c = t.cart[i];
      items.push({ id: c.id, name: c.name, qty: c.qty, price: c.price });
    }
    const order = {
      id: "VX" + String(Date.now()).slice(-8), email: user.email, date: Date.now(),
      payment: method, paymentRef: payment.ref, total: t.total,
      items: items
    };
    const orders = getOrders();
    orders.push(order);
    saveData("voltix_orders", orders);
    return order;
  });
}

/* look up the delivery date for a pincode */
export function checkDelivery(pin, price) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (!/^[1-9]\d{5}$/.test(pin)) {
        reject(new Error("Please enter a valid 6-digit pincode."));
        return;
      }
      const bigCities = ["11", "40", "56", "60", "70", "50", "12", "16"];   // first 2 digits of metro pincodes
      const days = bigCities.indexOf(pin.slice(0, 2)) !== -1 ? 2 : 5;
      const date = new Date(Date.now() + days * 86400000);
      resolve("Delivery to " + pin + " by " + date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) + (price >= FREE_SHIPPING_ABOVE ? " · Free shipping" : ""));
    }, 600);
  });
}
