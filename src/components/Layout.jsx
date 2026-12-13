import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Header from "./Header";
import Footer from "./Footer";
import Chatbot from "./Chatbot";

/* header + page + footer + toast + popup + chatbot, shared by every page */
function Layout() {
  const store = useStore();
  const location = useLocation();

  // go to the top on every new page (or to a section if a link asked for it)
  useEffect(function () {
    const section = location.state && location.state.scrollTo;
    if (section) {
      setTimeout(function () {
        const el = document.getElementById(section);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.state]);

  // Escape closes the popup, and the page can't scroll while it is open
  useEffect(function () {
    function onKey(e) {
      if (e.key === "Escape") store.closePopup();
    }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, []);

  useEffect(function () {
    document.body.style.overflow = store.popup ? "hidden" : "";
  }, [store.popup]);

  // if a product image is missing, hide the broken icon
  useEffect(function () {
    function onError(e) {
      if (e.target.tagName === "IMG") e.target.style.visibility = "hidden";
    }
    document.addEventListener("error", onError, true);
    return function () { document.removeEventListener("error", onError, true); };
  }, []);

  function backClicked(e) {
    if (e.target === e.currentTarget) store.closePopup();
  }

  return (
    <div>
      <Header />
      <Suspense fallback={<main className="container"><div className="skeleton skeleton-wide"></div></main>}>
        <Outlet />
      </Suspense>
      <Footer />

      <div className="toast-wrap" id="toast-wrap" aria-live="polite">
        {store.toasts.map(function (t) {
          return <div className={"toast " + t.type + (t.out ? " out" : "")} key={t.id}>{t.text}</div>;
        })}
      </div>

      {store.popup && (
        <div className="modal-back" onClick={backClicked}>
          <div className="modal" role="dialog" aria-modal="true">
            <button className="modal-x" type="button" aria-label="Close" onClick={store.closePopup}>✕</button>
            {store.popup}
          </div>
        </div>
      )}

      <Chatbot />
    </div>
  );
}

export default Layout;
