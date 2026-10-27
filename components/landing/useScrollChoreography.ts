'use client';

import { useEffect } from 'react';

/**
 * Single IntersectionObserver for scroll reveals as specified:
 * - rootMargin '0px 0px -12% 0px', threshold 0.08
 * - adds 'in' class and unobserves
 * - hero elements are NOT observed (they reveal on rAF directly)
 */
export function useScrollChoreography() {
  useEffect(() => {
    // Only proceed if JS class is present (i.e. not reduced motion)
    if (!document.documentElement.classList.contains('js')) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -12% 0px',
        threshold: 0.08,
      }
    );

    const revealElements = document.querySelectorAll('.reveal-init:not(.hero-reveal-init)');
    revealElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
}
