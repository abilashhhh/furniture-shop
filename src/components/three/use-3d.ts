"use client";

import { useEffect, useState, type RefObject } from "react";

/** WebGL support, whether the element is near the viewport, and the reduced-motion preference. */
export function use3D(ref: RefObject<Element | null>) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [near, setNear] = useState(false); // becomes true once, to start loading
  const [visible, setVisible] = useState(false); // tracks on/off screen, to pause rendering
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setSupported(!!(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setSupported(false);
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const preload = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    const onScreen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    preload.observe(el);
    onScreen.observe(el);
    return () => {
      preload.disconnect();
      onScreen.disconnect();
    };
  }, [ref]);

  return { supported, near, visible, reducedMotion };
}
