/* =========================================================
   StoreContext.jsx — everything that is shared by all pages:
   cart, promo code, wishlist, logged-in user, toast messages
   and the popup (modal). Data is saved in localStorage with
   the same keys the old site used.
   ========================================================= */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MAX_QTY, getData, saveData, removeData, findProduct } from "../lib/helpers";
import { getTotals, getCurrentUser, logOut as logOutUser } from "../lib/server";

const StoreContext = createContext(null);

export function useStore() {
  return useContext(StoreContext);
}

export function StoreProvider(props) {
  const [cart, setCart] = useState(function () { return getData("voltix_cart", []); });
  const [promo, setPromo] = useState(function () { return getData("voltix_promo", ""); });
  const [wishlist, setWishlist] = useState(function () { return getData("voltix_wishlist", []); });
  const [user, setUser] = useState(function () { return getCurrentUser(); });
  const [toasts, setToasts] = useState([]);
  const [popup, setPopup] = useState(null);
  const [chatAsk, setChatAsk] = useState(null);   // { text, n } — a question sent to the chatbot from outside

  /* save to localStorage whenever these change */
  useEffect(function () { saveData("voltix_cart", cart); }, [cart]);
  useEffect(function () {
    if (promo) saveData("voltix_promo", promo);
    else removeData("voltix_promo");
  }, [promo]);
  useEffect(function () { saveData("voltix_wishlist", wishlist); }, [wishlist]);

  /* ----- cart ----- */
  function cartCount() {
    let sum = 0;
    for (let i = 0; i < cart.length; i++) sum += cart[i].qty;
    return sum;
  }

  function addToCart(id, qty) {
    const p = findProduct(id);
    if (!p) return;
    const limit = Math.min(MAX_QTY, p.stock);
    const newCart = [];
    let found = false;
    for (let i = 0; i < cart.length; i++) {
      const item = cart[i];
      if (item.id === id) {
        found = true;
        newCart.push({ ...item, qty: Math.min(limit, item.qty + qty) });
      } else {
        newCart.push(item);
      }
    }
    if (!found) {
      newCart.push({ id: p.id, name: p.name, brand: p.brand, price: p.price, image: p.images[0], qty: Math.min(limit, qty) });
    }
    setCart(newCart);
  }

  function setCartQty(id, qty) {
    const p = findProduct(id);
    const limit = Math.min(MAX_QTY, p ? p.stock : MAX_QTY);
    const newQty = Math.max(1, Math.min(limit, qty || 1));
    const newCart = [];
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].id === id) newCart.push({ ...cart[i], qty: newQty });
      else newCart.push(cart[i]);
    }
    setCart(newCart);
  }

  function removeFromCart(id) {
    const newCart = [];
    for (let i = 0; i < cart.length; i++) {
      if (cart[i].id !== id) newCart.push(cart[i]);
    }
    setCart(newCart);
  }

  function clearCart() {
    setPromo("");
    setCart([]);
  }

  const totals = useMemo(() => getTotals(cart, promo), [cart, promo]);

  /* ----- wishlist ----- */
  function inWishlist(id) {
    return wishlist.indexOf(id) !== -1;
  }

  // returns true when the product is now in the wishlist
  function toggleWishlist(id) {
    let list;
    if (wishlist.indexOf(id) !== -1) {
      list = [];
      for (let i = 0; i < wishlist.length; i++) {
        if (wishlist[i] !== id) list.push(wishlist[i]);
      }
    } else {
      list = wishlist.concat([id]);
    }
    setWishlist(list);
    return list.indexOf(id) !== -1;
  }

  /* ----- user ----- */
  function refreshUser() {
    setUser(getCurrentUser());
  }

  function logOut() {
    logOutUser();
    setUser(null);
  }

  /* ----- toast ----- */
  const showToast = useCallback((message, type) => {
    const id = Date.now() + Math.random();
    setToasts(function (old) { return old.concat([{ id: id, text: message, type: type || "ok", out: false }]); });
    setTimeout(function () {
      setToasts(function (old) {
        return old.map(function (t) { return t.id === id ? { ...t, out: true } : t; });
      });
    }, 2600);
    setTimeout(function () {
      setToasts(function (old) { return old.filter(function (t) { return t.id !== id; }); });
    }, 2900);
  }, []);

  /* ----- popup ----- */
  function showPopup(content) {
    setPopup(content);
  }
  const closePopup = useCallback(() => setPopup(null), []);

  /* ----- chatbot (footer help links ask Volt a question) ----- */
  function askChatbot(text) {
    setChatAsk({ text: text, n: Date.now() });
  }

  const value = {
    cart, totals, promo, setPromo, cartCount: cartCount(),
    addToCart, setCartQty, removeFromCart, clearCart,
    wishlist, inWishlist, toggleWishlist,
    user, refreshUser, logOut,
    toasts, showToast,
    popup, showPopup, closePopup,
    chatAsk, askChatbot
  };

  return <StoreContext.Provider value={value}>{props.children}</StoreContext.Provider>;
}
