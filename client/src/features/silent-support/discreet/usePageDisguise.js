import { useLayoutEffect } from "react";

const TITLE = "Tile Match";
const ICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0d1424"/><path d="M7 7h8v8H7zM17 17h8v8h-8z" fill="#82afff"/></svg>',
)}`;

/** Replaces the tab title, icon and browser colours while the game is shown. */
export function usePageDisguise(theme) {
  useLayoutEffect(() => {
    const attributes = [
      ['link[rel="icon"]', "href", ICON],
      ['meta[name="theme-color"]', "content", theme === "light" ? "#ffffff" : "#000000"],
      ['meta[name="color-scheme"]', "content", theme],
      ['meta[name="description"]', "content", "A free memory card game."],
    ];
    const previousTitle = document.title;
    document.title = TITLE;

    const restore = attributes.map(([selector, attribute, value]) => {
      const element = document.querySelector(selector);
      const previous = element?.getAttribute(attribute);
      element?.setAttribute(attribute, value);
      return () => element?.setAttribute(attribute, previous);
    });

    return () => {
      document.title = previousTitle;
      restore.forEach((undo) => undo());
    };
  }, [theme]);
}
