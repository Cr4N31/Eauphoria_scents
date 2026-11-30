import { useEffect } from "react";

/** Reveal elements on entry and reset them on exit so they replay on re-entry. */
export function useScrollReveal(containerRef) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const targets = new Set();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
    );

    const observeTargets = (root) => {
      if (root.matches?.("[data-scroll-reveal]") && !targets.has(root)) {
        targets.add(root);
        observer.observe(root);
      }
      root.querySelectorAll?.("[data-scroll-reveal]").forEach((target) => {
        if (targets.has(target)) return;
        targets.add(target);
        observer.observe(target);
      });
    };

    observeTargets(container);
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) observeTargets(node);
        });
      });
    });
    mutationObserver.observe(container, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, [containerRef]);
}
