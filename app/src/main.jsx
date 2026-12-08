import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { StateProvider } from "./state/AppState.jsx";
import { DataProvider } from "./data/DataProvider.jsx";
// Fonts are bundled with the app (no request to Google Fonts).
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./tailwind.css";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <StateProvider>
      <DataProvider>
        <App />
      </DataProvider>
    </StateProvider>
  </React.StrictMode>,
);
