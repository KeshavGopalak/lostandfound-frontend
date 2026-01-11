import * as React from "react";
import { createRoot } from "react-dom/client";
// Ensure legacy/compiled JSX that expects `React` global works at runtime
if (typeof window !== "undefined" && !window.React) window.React = React;
import App from "./App.jsx";
import "./index.css";

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
