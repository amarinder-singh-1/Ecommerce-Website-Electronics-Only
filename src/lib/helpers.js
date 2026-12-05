/* =========================================================
   helpers.js — settings and small helper functions
   (ported from the first part of the old script.js)
   ========================================================= */

import { products } from "../data/products";

export const FREE_SHIPPING_ABOVE = 1999;   // free delivery above this amount (₹)
export const SHIPPING_FEE = 99;            // delivery charge below that (₹)
export const GST_RATE = 0.18;              // GST is already included in prices
export const PER_PAGE = 9;                 // products per page on the shop page
export const MAX_QTY = 10;                 // max quantity of one item in the cart

export const PROMO_CODES = {
  VOLTIX10:   { type: "percent", value: 10, text: "10% off your order" },
  WELCOME500: { type: "flat", value: 500, min: 5000, text: "₹500 off orders above ₹5,000" },
  FREESHIP:   { type: "shipping", text: "Free shipping" }
};

export const CATEGORIES = [
  { key: "smartphones", label: "Smartphones" },
  { key: "audio", label: "Audio" },
  { key: "gaming", label: "Gaming" },
  { key: "computers", label: "Computers" },
  { key: "wearables", label: "Wearables" },
  { key: "accessories", label: "Accessories" }
];

/* localStorage helpers (they never crash if storage is blocked) */
export function getData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (e) {
    return fallback;
  }
}

export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    /* storage blocked */
  }
}

export function removeData(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    /* storage blocked */
  }
}

export function formatPrice(amount) {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

export function categoryName(key) {
  let found = null;
  for (let i = 0; i < CATEGORIES.length; i++) {
    if (CATEGORIES[i].key === key) found = CATEGORIES[i];
  }
  return found ? found.label : "Products";
}

export function findProduct(id) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) return products[i];
  }
  return undefined;
}

export function discountPercent(p) {
  return p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
}

export function starText(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

/* search used by the header box and the shop page */
export function searchProducts(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const result = [];
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const all = (p.name + " " + p.brand + " " + categoryName(p.cat)).toLowerCase();
    let ok = true;
    for (let j = 0; j < words.length; j++) {
      if (all.indexOf(words[j]) === -1) ok = false;
    }
    if (ok) result.push(p);
  }
  return result;
}

/* wait for some milliseconds, then resolve */
export function delay(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}
