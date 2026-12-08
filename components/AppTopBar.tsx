'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Menu, X } from 'lucide-react';

export type StardustSurface = 'STUDIO' | 'SHORTS' | 'LEARN';

interface AppTopBarProps {
  surface: StardustSurface;
  leftSlot?: React.ReactNode;
  centerSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

const SURFACE_LINKS: Array<{ key: StardustSurface; label: string; href: string }> = [
  { key: 'STUDIO', label: 'Studio 16:9', href: '/studio' },
  { key: 'SHORTS', label: 'Shorts', href: '/shorts' },
  { key: 'LEARN', label: 'Learn', href: '/learn' },
];

export const AppTopBar: React.FC<AppTopBarProps> = ({
  surface,
  leftSlot,
  centerSlot,
  rightSlot,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 hairline-b bg-ground/95 backdrop-blur-md">
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="group flex items-center gap-2 hover:opacity-85 transition-opacity shrink-0"
            title="Volver a Stardust Inicio"
          >
            <span className="w-7 h-7 rounded-full bg-ground-dimmer border border-hairline flex items-center justify-center text-ink-secondary group-hover:text-ink group-hover:border-signal transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span className="flex items-baseline">
              <span className="font-display text-sm tracking-tight font-extrabold text-ink">
                STARDUST
              </span>
              <span className="text-signal text-sm leading-none font-bold">.{surface}</span>
            </span>
          </Link>

          {leftSlot ? <div className="flex items-center gap-2 min-w-0">{leftSlot}</div> : null}
        </div>

        {centerSlot ? (
          <div className="hidden md:flex items-center justify-center min-w-0">{centerSlot}</div>
        ) : null}

        <div className="flex items-center gap-2 shrink-0">
          {rightSlot}

          <nav aria-label="Herramientas de Stardust" className="hidden sm:flex items-center gap-1.5 font-mono text-[11px]">
            {SURFACE_LINKS.map((item) => {
              const isCurrent = item.key === surface;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`h-8 px-3 rounded-full border flex items-center transition-colors ${
                    isCurrent
                      ? 'bg-signal/15 border-signal text-signal font-bold'
                      : 'bg-ground-dimmer/70 border-hairline text-ink-secondary hover:text-ink hover:border-signal/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="sm:hidden min-w-11 min-h-11 rounded-lg bg-ground-dimmer border border-hairline text-ink-secondary hover:text-ink flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Herramientas de Stardust (móvil)"
          className="sm:hidden px-4 pb-3 pt-1 border-t border-hairline/70 flex items-center gap-2 font-mono text-xs"
        >
          {SURFACE_LINKS.map((item) => {
            const isCurrent = item.key === surface;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex-1 min-h-11 px-3 rounded-full border flex items-center justify-center transition-colors ${
                  isCurrent
                    ? 'bg-signal/15 border-signal text-signal font-bold'
                    : 'bg-ground-dimmer/70 border-hairline text-ink-secondary hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
};
