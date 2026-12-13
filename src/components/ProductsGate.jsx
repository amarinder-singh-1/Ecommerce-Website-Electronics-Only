import { useCallback, useEffect, useState } from "react";
import { setProducts } from "../data/products";
import { fetchProducts } from "../lib/api";
import { withTimeout } from "../lib/server";

/* downloads the catalogue once, then shows the app.
   Handles the four states: loading, error, empty and success. */
function ProductsGate({ children }) {
  const [status, setStatus] = useState("loading");
  const [errorText, setErrorText] = useState("");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const list = await withTimeout(fetchProducts(), 8000);
      setProducts(list);
      setStatus(list.length ? "ready" : "empty");
    } catch (err) {
      setErrorText(err.message);
      setStatus("error");
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (status === "ready") return children;

  if (status === "loading") {
    return (
      <main className="container" aria-busy="true" aria-label="Loading products">
        <div className="skeleton skeleton-wide"></div>
      </main>
    );
  }

  return (
    <main className="container shop-empty">
      <div className="empty-ico">{status === "error" ? "⚠️" : "📦"}</div>
      <h3>{status === "error" ? "Something went wrong" : "No products yet"}</h3>
      <p>{status === "error" ? errorText : "Please check back soon."}</p>
      <button className="btn-primary" type="button" onClick={load}>Try again</button>
    </main>
  );
}

export default ProductsGate;
