import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

import { initialDemoData, parseDemoData, type DemoData } from "@/lib/bijli-buddy";

const storageKey = "bijli-buddy-demo-v1";
const DemoContext = createContext<{ data: DemoData; setData: Dispatch<SetStateAction<DemoData>> } | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DemoData>(initialDemoData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        const next = parseDemoData(parsed);
        if (next) setData(next);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, ready]);

  return <DemoContext.Provider value={{ data, setData }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}