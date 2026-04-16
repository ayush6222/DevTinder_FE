import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/main.scss"; // SCSS entry — replaces index.css
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
