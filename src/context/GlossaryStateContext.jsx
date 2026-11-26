import { createContext, useContext, useEffect, useState } from "react";

const GlossaryStateContext = createContext(null);
const STORAGE_KEY = "cfi-glossary-open";

function getInitialGlossaryState() {
  try {
    const savedState = window.localStorage.getItem(STORAGE_KEY);
    return savedState === null ? true : savedState === "true";
  } catch {
    return true;
  }
}

export function GlossaryStateProvider({ children }) {
  const [glossaryOpen, setGlossaryOpen] = useState(getInitialGlossaryState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(glossaryOpen));
    } catch {
      // Keep the in-memory preference when browser storage is unavailable.
    }
  }, [glossaryOpen]);

  return (
    <GlossaryStateContext.Provider value={{ glossaryOpen, setGlossaryOpen }}>
      {children}
    </GlossaryStateContext.Provider>
  );
}

export function useGlossaryState() {
  const context = useContext(GlossaryStateContext);
  if (!context) throw new Error("useGlossaryState must be used within GlossaryStateProvider");
  return context;
}
