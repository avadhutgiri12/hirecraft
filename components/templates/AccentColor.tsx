"use client";

import { useEffect } from "react";

interface AccentColorProps {
  color: string;
  lightColor: string;
}

export function AccentColor({ color, lightColor }: AccentColorProps) {
  useEffect(() => {
    document.documentElement.style.setProperty("--accent-color", color);
    document.documentElement.style.setProperty("--accent-light", lightColor);
  }, [color, lightColor]);

  return null;
}