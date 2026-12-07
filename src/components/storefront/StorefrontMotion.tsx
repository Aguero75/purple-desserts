"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";

const smoothEase = [0.22, 1, 0.36, 1] as const;

export function StorefrontMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function PageEntrance({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: smoothEase }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
  image = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  image?: boolean;
}) {
  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        y: image ? 14 : 22,
        scale: image ? 0.97 : 1,
      }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: image ? 0.8 : 0.7, ease: smoothEase, delay }}
    >
      {children}
    </motion.div>
  );
}
