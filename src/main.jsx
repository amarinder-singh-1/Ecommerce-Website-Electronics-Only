import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import ProductsGate from "./components/ProductsGate";
import { StoreProvider } from "./context/StoreContext";
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <StoreProvider>
        <ProductsGate>
          <App />
        </ProductsGate>
      </StoreProvider>
    </HashRouter>
  </React.StrictMode>
);
