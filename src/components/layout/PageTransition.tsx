"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Brief cross-fade on route change. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
