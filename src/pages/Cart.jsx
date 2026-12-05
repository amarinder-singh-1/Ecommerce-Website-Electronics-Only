import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Checkout from "../components/Checkout";
import { FREE_SHIPPING_ABOVE, MAX_QTY, PROMO_CODES, findProduct, formatPrice } from "../lib/helpers";

function Cart() {
  const store = useStore();
  const navigate = useNavigate();
  const t = store.totals;
  const [promoText, setPromoText] = useState(t.code || "");
  const [promoError, setPromoError] = useState("");

  useEffect(function () {
    document.title = "Your Cart — Voltix";
  }, []);

  function increase(item) {
    const p = findProduct(item.id);
    if (item.qty >= Math.min(MAX_QTY, p ? p.stock : MAX_QTY)) store.showToast("Maximum quantity reached", "error");
    store.setCartQty(item.id, item.qty + 1);
  }

  function remove(item) {
    store.removeFromCart(item.id);
    store.showToast("Item removed");
  }

  function promoClicked() {
    // when a working code is applied, the button removes it
    if (t.code && t.promoWorks) {
      store.setPromo("");
      setPromoText("");
      setPromoError("");
      return;
    }
    const code = promoText.trim().toUpperCase();
    if (!PROMO_CODES[code]) {
      setPromoError("Invalid promo code");
      return;
    }
    setPromoError("");
    store.setPromo(code);
    setPromoText(code);
  }

  function checkout() {
    if (!store.user) {
      store.showToast("Please log in to place your order", "error");
      setTimeout(function () { navigate("/login?next=/cart"); }, 900);
      return;
    }
    store.showPopup(<Checkout />);
  }

  // the little message under the promo box
  let promoMsg = "Try VOLTIX10, WELCOME500 or FREESHIP";
  let promoClass = t.promoWorks ? "ok" : "err";
  if (promoError) promoMsg = promoError;
  else if (t.code && PROMO_CODES[t.code]) promoMsg = t.promoWorks ? "✓ " + PROMO_CODES[t.code].text + " applied" : t.promoMessage;

  return (
    <div>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Home</Link><span>/</span>Cart</div>
          <h1>Your Cart</h1>
        </div>
      </div>

      <main>
        <div id="cart-root">
          {t.cart.length === 0 ? (
            <div className="container shop-empty">
              <div className="empty-ico">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Looks like you haven't added anything yet.</p>
              <Link className="btn-primary" to="/shop">Start shopping</Link>
            </div>
          ) : (
            <div className="container cart-layout">
              <div className="cart-list">
                {t.cart.map(function (item) {
                  const link = "/product?id=" + encodeURIComponent(item.id);
                  return (
                    <div className="cart-row" key={item.id}>
                      <Link className="cart-img" to={link}><img src={item.image} alt={item.name} /></Link>
                      <div className="cart-meta">
                        <Link className="cart-title" to={link}>{item.name}</Link>
                        <small>{item.brand} · {formatPrice(item.price)} each</small>
                        <button type="button" className="remove-link" onClick={function () { remove(item); }}>Remove</button>
                      </div>
                      <div className="cart-qty">
                        <button type="button" aria-label="Decrease quantity" onClick={function () { store.setCartQty(item.id, item.qty - 1); }}>−</button>
                        <input type="text" value={item.qty} inputMode="numeric" aria-label="Quantity"
                          onChange={function (e) { store.setCartQty(item.id, parseInt(e.target.value, 10)); }} />
                        <button type="button" aria-label="Increase quantity" onClick={function () { increase(item); }}>+</button>
                      </div>
                      <div className="cart-line">{formatPrice(item.price * item.qty)}</div>
                    </div>
                  );
                })}
                <div className="cart-foot">
                  <Link to="/shop" className="view-all">← Continue shopping</Link>
                  <button type="button" className="remove-link" onClick={store.clearCart}>Clear cart</button>
                </div>
              </div>

              <aside className="cart-summary">
                <h3>Order summary</h3>
                {t.toFree > 0 ? (
                  <div className="ship-bar">
                    <small>Add <b>{formatPrice(t.toFree)}</b> more for free shipping</small>
                    <div className="bar"><span style={{ width: Math.min(100, Math.round(t.subtotal / FREE_SHIPPING_ABOVE * 100)) + "%" }}></span></div>
                  </div>
                ) : (
                  <div className="ship-bar ok"><small>🎉 You've unlocked free shipping</small></div>
                )}
                <div className="summary-row"><span>Subtotal ({store.cartCount} items)</span><span>{formatPrice(t.subtotal)}</span></div>
                {t.discount ? <div className="summary-row disc"><span>Discount ({t.code})</span><span>− {formatPrice(t.discount)}</span></div> : null}
                <div className="summary-row"><span>Shipping</span><span>{t.shipping ? formatPrice(t.shipping) : "Free"}</span></div>
                <div className="summary-row muted"><span>Includes GST (18%)</span><span>{formatPrice(t.gst)}</span></div>
                <div className="promo-row">
                  <input type="text" placeholder="Promo code" aria-label="Promo code" value={promoText}
                    onChange={function (e) { setPromoText(e.target.value); }} />
                  <button type="button" onClick={promoClicked}>{t.code && t.promoWorks ? "Remove" : "Apply"}</button>
                </div>
                <div className={"promo-msg " + promoClass} id="promo-msg">{promoMsg}</div>
                <div className="summary-row total"><span>Total</span><span>{formatPrice(t.total)}</span></div>
                <button className="btn-primary" type="button" onClick={checkout}>Proceed to checkout</button>
                <p className="empty-cart-note">7-day easy returns on all orders.</p>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Cart;
