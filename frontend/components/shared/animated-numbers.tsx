"use client";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  format?: (value: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 2,
  format = (val) => val.toString(),
  className = "",
}: AnimatedNumberProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);
  const displayValue = useTransform(rounded, format);

  useEffect(() => {
    const animation = animate(count, value, { duration });
    return animation.stop;
  }, [value]);

  return <motion.span className={className}>{displayValue}</motion.span>;
}