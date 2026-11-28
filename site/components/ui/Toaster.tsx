"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";

export default function Toaster() {
  const [msg, setMsg] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg({ id: Date.now(), text: (e as CustomEvent<string>).detail });
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2600);
    };
    addEventListener("toast", on);
    return () => removeEventListener("toast", on);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div
            key={msg.id}
            initial={{ y: 24, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 34 }}
            className="flex items-center gap-2 rounded-full bg-deep px-5 py-3 text-sm text-deep-ink shadow-lift"
          >
            <Check className="size-4 text-gold-2" />
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
