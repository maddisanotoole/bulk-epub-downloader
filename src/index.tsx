import ReactDOM from "react-dom/client";
import App from "./App";
import React from "react";
import bookFavicon from "./assets/book.svg";

const faviconLink = document.querySelector(
  "link[rel='icon']",
) as HTMLLinkElement | null;

if (faviconLink) {
  faviconLink.href = bookFavicon;
  faviconLink.type = "image/svg+xml";
} else {
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = bookFavicon;
  document.head.appendChild(link);
}

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement,
);
root.render(<App />);
