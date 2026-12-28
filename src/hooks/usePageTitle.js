// src/hooks/usePageTitle.js
import { useEffect } from "react";

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title;
  }, [title]);
};
