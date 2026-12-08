'use client';

import React from 'react';
import Link from 'next/link';

interface NavigationProps {
  onOpenStudio?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ onOpenStudio }) => {
  const links = [
    { label: 'STUDIO', href: '/studio' },
    { label: 'SHORTS', href: '/shorts' },
    { label: 'LEARN', href: '/learn' },
    { label: 'ACOUSTICS', href: '#telemetry' },
    { label: 'ARCHITECTURE', href: '#specs' },
    { label: 'MECHANICS', href: '#mechanics' },
  ];

  return (
    <nav
      className="fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-6 sm:px-10 hairline-b transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ground) 82%, transparent)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      {/* Brand Left */}
      <Link
        href="/"
        className="font-display text-[16px] font-extrabold tracking-[-0.035em] text-ink select-none flex items-baseline"
      >
        <span>STARDUST</span>
        <span className="text-signal text-[18px] leading-none ml-[1px]">.</span>
      </Link>

      {/* Navigation Right */}
      <div className="flex items-center gap-6 sm:gap-8">
        <div className="hidden md:flex items-center gap-6">
          {links.map((link, idx) =>
            link.href.startsWith('/') ? (
              <Link
                key={idx}
                href={link.href}
                className="font-mono-meta text-ink-secondary hover:text-ink transition-colors py-1 border-b border-transparent hover:border-signal"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={idx}
                href={link.href}
                className="font-mono-meta text-ink-secondary hover:text-ink transition-colors py-1 border-b border-transparent hover:border-signal"
              >
                {link.label}
              </a>
            )
          )}
        </div>

        {onOpenStudio ? (
          <button
            type="button"
            onClick={onOpenStudio}
            className="pill-button pill-primary"
          >
            <span>LAUNCH STUDIO</span>
          </button>
        ) : (
          <Link
            href="/studio"
            className="pill-button pill-primary"
          >
            <span>LAUNCH STUDIO</span>
          </Link>
        )}
      </div>
    </nav>
  );
};
