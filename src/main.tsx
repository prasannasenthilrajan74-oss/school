import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "./styles/global.css";

/** Registers production caching so repeat visits reuse local static assets. */
function registerStaticAssetCache() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener(
    "load",
    () => {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
        console.error("The offline asset cache could not be registered.", error);
      });
    },
    { once: true }
  );
}

registerStaticAssetCache();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
