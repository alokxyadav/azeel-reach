"use client";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";

type Kind = "success" | "error" | "info";
interface Item { id: number; text: string; kind: Kind; }
const Ctx = createContext<(text: string, kind?: Kind) => void>(() => undefined);
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]); const n = useRef(0);
  const push = useCallback((text: string, kind: Kind = "success") => {
    const id = ++n.current;
    setItems((x) => [...x.slice(-3), { id, text, kind }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), kind === "error" ? 6000 : 3500);
  }, []);
  const Icon = { success: CheckCircle2, error: XCircle, info: Info };
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {items.map((t) => { const I = Icon[t.kind]; return (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className="card pointer-events-auto flex animate-toast items-start gap-2.5 bg-white p-3 text-sm shadow-lg dark:bg-night">
            <I size={16} className={`mt-0.5 shrink-0 ${t.kind === "success" ? "text-brand" : t.kind === "error" ? "text-red-600" : "text-muted"}`} /><span>{t.text}</span>
          </div>); })}
      </div>
    </Ctx.Provider>
  );
}
