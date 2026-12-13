import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatPrice, getData, saveData } from "../lib/helpers";
import { orderEta, placeOrder } from "../lib/server";
import { fetchPincode } from "../lib/api";

/* the checkout popup (demo — no real payment) */
function Checkout() {
  const store = useStore();
  const user = store.user;
  const t = store.totals;
  const saved = getData("voltix_address_" + user.email, {});

  const [name, setName] = useState(saved.name || user.first + " " + user.last);
  const [phone, setPhone] = useState(saved.phone || "");
  const [pin, setPin] = useState(saved.pin || "");
  const [addr, setAddr] = useState(saved.addr || "");
  const [city, setCity] = useState(saved.city || "");
  const [pay, setPay] = useState("UPI");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pinInfo, setPinInfo] = useState("");

  // look up the city and state as soon as a full pincode is typed
  useEffect(() => {
    setPinInfo("");
    if (!/^[1-9]\d{5}$/.test(pin)) return;
    const controller = new AbortController();
    setPinInfo("Looking up pincode…");
    fetchPincode(pin, controller.signal)
      .then((place) => {
        if (!place) {
          setPinInfo("Pincode not found. Please check it.");
          return;
        }
        const { district, state } = place;
        setCity(`${district}, ${state}`);
        setPinInfo(`${district}, ${state}`);
      })
      .catch(() => {
        if (!controller.signal.aborted) setPinInfo("Could not look up the pincode. Type your city below.");
      });
    return () => controller.abort();   // ignore the old request if the pincode changes
  }, [pin]);

  function submit(e) {
    e.preventDefault();
    let error = "";
    if (!name.trim()) error = "Please enter your name.";
    else if (!/^[6-9]\d{9}$/.test(phone.trim())) error = "Enter a valid 10-digit Indian mobile number.";
    else if (!/^[1-9]\d{5}$/.test(pin.trim())) error = "Enter a valid 6-digit pincode.";
    else if (!addr.trim()) error = "Please enter your address.";
    else if (!city.trim()) error = "Please enter your city and state.";
    if (error) {
      setMessage(error);
      return;
    }

    saveData("voltix_address_" + user.email, { name: name.trim(), phone: phone.trim(), pin: pin.trim(), addr: addr.trim(), city: city.trim() });
    setBusy(true);
    setMessage("");
    // place the order: stock check + payment run together (Promise.all inside placeOrder)
    placeOrder(user, pay, store.cart, store.promo)
      .then(function (order) {
        store.clearCart();
        store.showPopup(
          <div className="order-ok">
            <div className="ok-ring">✓</div>
            <h3>Order placed!</h3>
            <p className="modal-sub">Thank you, {user.first}. Your order <b>{order.id}</b> is confirmed and will arrive by <b>{orderEta(order)}</b>.</p>
            <p className="modal-sub">Total: <b>{formatPrice(order.total)}</b> via {order.payment}. Ask our chat assistant to track it any time.</p>
            <Link className="btn-primary" to="/shop" onClick={store.closePopup}>Continue shopping</Link>
          </div>
        );
      })
      .catch(function (err) {
        setMessage(err.message);
        setBusy(false);
      });
  }

  return (
    <div>
      <h3>Checkout</h3>
      <p className="modal-sub">Delivering to {user.first} · total <b>{formatPrice(t.total)}</b></p>
      <form id="co-form" noValidate onSubmit={submit}>
        <div className="field"><label htmlFor="co-name">Full name</label><input id="co-name" value={name} onChange={function (e) { setName(e.target.value); }} /></div>
        <div className="field-row">
          <div className="field"><label htmlFor="co-phone">Mobile number</label><input id="co-phone" inputMode="numeric" maxLength={10} placeholder="10-digit number" value={phone} onChange={function (e) { setPhone(e.target.value); }} /></div>
          <div className="field"><label htmlFor="co-pin">Pincode</label><input id="co-pin" inputMode="numeric" maxLength={6} placeholder="6-digit pincode" value={pin} onChange={function (e) { setPin(e.target.value); }} /></div>
        </div>
        <div className="field-hint" aria-live="polite">{pinInfo}</div>
        <div className="field"><label htmlFor="co-addr">Address</label><input id="co-addr" placeholder="House no., street, area" value={addr} onChange={function (e) { setAddr(e.target.value); }} /></div>
        <div className="field"><label htmlFor="co-city">City &amp; state</label><input id="co-city" placeholder="e.g. Panipat, Haryana" value={city} onChange={function (e) { setCity(e.target.value); }} /></div>
        <div className="field">
          <label>Payment method</label>
          <div className="pay-opts">
            <label className="pay-opt"><input type="radio" name="pay" value="UPI" checked={pay === "UPI"} onChange={function () { setPay("UPI"); }} /> UPI (GPay / PhonePe / Paytm)</label>
            <label className="pay-opt"><input type="radio" name="pay" value="Card" checked={pay === "Card"} onChange={function () { setPay("Card"); }} /> Credit / Debit card</label>
            <label className="pay-opt"><input type="radio" name="pay" value="Cash on Delivery" checked={pay === "Cash on Delivery"} onChange={function () { setPay("Cash on Delivery"); }} /> Cash on delivery</label>
          </div>
        </div>
        <div className="form-msg" id="co-msg" role="alert">{message}</div>
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? "Processing payment…" : "Place order · " + formatPrice(t.total)}
        </button>
        <p className="terms-note">Demo checkout — no real payment is taken.</p>
      </form>
    </div>
  );
}

export default Checkout;
