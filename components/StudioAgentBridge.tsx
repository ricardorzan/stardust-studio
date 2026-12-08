'use client';

import React, { useEffect, useState } from 'react';
import { createAgent, registerTools } from '@ui-sdk/react/agent';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createConfirm,
} from '@ui-sdk/react/alert-dialog';
import { ShieldAlert } from 'lucide-react';
import { notify } from '@/lib/toaster';

type AgentInstance = ReturnType<typeof createAgent>;

declare global {
  interface Window {
    __STARDUST_AGENT__?: AgentInstance;
  }
}

export function StudioAgentBridge() {
  const [confirmAgentAction] = useState(() => createConfirm<{ message: string }>());

  useEffect(() => {
    const agent = createAgent({
      allow: async (step, { signal }) => {
        if (step.confirm) {
          if (signal.aborted) return false;
          return confirmAgentAction({ message: step.confirm });
        }
        return true;
      },
    });

    window.__STARDUST_AGENT__ = agent;

    const unregisterTools = registerTools(agent, {
      allow: async (step, { signal }) => {
        if (signal.aborted) return false;
        if (step.confirm) {
          return confirmAgentAction({ message: step.confirm });
        }
        return true;
      },
    });

    const unsubscribe = agent.subscribe((change) => {
      if (change.source === 'agent') {
        const target = change.label || change.component;
        notify.info(`Agente ejecutó "${target}"`, `${change.key} → ${String(change.value)}`);
      }
    });

    return () => {
      unsubscribe();
      unregisterTools();
      if (window.__STARDUST_AGENT__ === agent) {
        delete window.__STARDUST_AGENT__;
      }
    };
  }, [confirmAgentAction]);

  return (
    <AlertDialog controller={confirmAgentAction.controller}>
      <AlertDialogBackdrop className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
      <AlertDialogContent<{ message: string }> className="fixed inset-0 z-[110] m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-2rem))] overflow-y-auto overscroll-contain bg-ground text-ink border border-signal/60 p-5 sm:p-6 font-mono shadow-2xl space-y-4 outline-none">
        {(state) => (
          <>
            <div className="flex items-start gap-3 border-b border-hairline pb-3">
              <ShieldAlert className="w-5 h-5 text-signal shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <AlertDialogTitle className="font-display text-sm font-bold text-ink">
                  Confirmar acción solicitada por agente
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs text-ink-secondary leading-relaxed">
                  {state.payload?.message ||
                    'Un agente solicitó ejecutar una acción sensible en Stardust Studio.'}
                </AlertDialogDescription>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <AlertDialogClose className="pill-button pill-secondary h-8 px-3 text-xs cursor-pointer">
                Cancelar
              </AlertDialogClose>
              <AlertDialogClose
                value="confirm"
                className="pill-button pill-primary h-8 px-4 text-xs cursor-pointer"
              >
                Autorizar
              </AlertDialogClose>
            </div>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
