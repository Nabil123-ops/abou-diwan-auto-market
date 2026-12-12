import { createContext, useContext } from "react";
export const SavedContext = createContext<{ ids: string[]; toggle: (id: string) => void }>({
  ids: [],
  toggle: () => {},
});
export const useSaved = () => useContext(SavedContext);
