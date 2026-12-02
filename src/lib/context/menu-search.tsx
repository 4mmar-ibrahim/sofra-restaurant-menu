"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const MenuSearchContext = createContext<{
  searchQuery: string;
  setSearchQuery: (query: string) => void;
} | null>(null);

export function MenuSearchProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  return (
    <MenuSearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      {children}
    </MenuSearchContext.Provider>
  );
}

export function useMenuSearch() {
  return useContext(MenuSearchContext);
}
