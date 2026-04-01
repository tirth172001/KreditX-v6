import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { CheckoutProvider } from "./context/CheckoutContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CheckoutProvider>
      <App />
    </CheckoutProvider>
  </StrictMode>
);
