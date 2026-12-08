'use client';

import React, { useEffect } from 'react';
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from '@ui-sdk/react/toast';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { toaster } from '@/lib/toaster';

export function StardustToaster() {
  useEffect(() => {
    return () => {
      toaster.dismiss();
    };
  }, []);

  return (
    <ToastRegion
      toaster={toaster}
      side="bottom"
      align="end"
      aria-label="Notificaciones de Stardust Studio"
      className="fixed bottom-5 right-5 z-[120] flex flex-col gap-2 w-[min(380px,calc(100vw-2rem))] pointer-events-none"
    >
      {(item) => (
        <Toast
          className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 bg-ground-dimmer text-ink border border-signal/50 data-[type=error]:border-danger/70 data-[type=success]:border-signal-lift/60 font-mono text-xs shadow-2xl transition-all duration-200 data-[starting-style]:opacity-0 data-[starting-style]:translate-y-2 data-[ending-style]:opacity-0 data-[ending-style]:translate-y-2"
        >
          <span className="mt-0.5 shrink-0">
            {item.type === 'error' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-danger" aria-hidden="true" />
            ) : item.type === 'success' ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-signal-lift" aria-hidden="true" />
            ) : (
              <Info className="w-3.5 h-3.5 text-signal" aria-hidden="true" />
            )}
          </span>
          <div className="flex-1 min-w-0 space-y-0.5">
            <ToastTitle className="font-semibold text-ink leading-snug break-words" />
            <ToastDescription className="text-[11px] text-ink-secondary leading-snug break-words" />
          </div>
          <ToastClose
            aria-label="Cerrar notificación"
            className="shrink-0 p-0.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </ToastClose>
        </Toast>
      )}
    </ToastRegion>
  );
}
