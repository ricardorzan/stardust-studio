'use client';

import React, { useState } from 'react';
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from '@ui-sdk/react/collapsible';
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from '@ui-sdk/react/progress';
import { CheckCircle2, ChevronDown, ChevronUp, Loader2, Terminal, XCircle } from 'lucide-react';
import type { ShortJobState } from '@/types/shorts';

interface PipelineProgressPanelProps {
  job: ShortJobState;
  onDismiss?: () => void;
}

export const PipelineProgressPanel: React.FC<PipelineProgressPanelProps> = ({
  job,
  onDismiss,
}) => {
  const [showLogs, setShowLogs] = useState(false);
  const effectiveShowLogs = showLogs || job.status === 'error';

  return (
    <Collapsible
      open={effectiveShowLogs}
      onOpenChange={(next) => setShowLogs(next)}
      className="p-4 rounded-xl bg-ground-deep border border-hairline space-y-3"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {job.status === 'running' ? (
            <Loader2 className="w-4 h-4 text-signal animate-spin shrink-0" />
          ) : job.status === 'completed' ? (
            <CheckCircle2 className="w-4 h-4 text-signal-lift shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-danger shrink-0" />
          )}
          <div className="min-w-0">
            <div className="font-mono text-xs text-ink font-semibold truncate">{job.stage}</div>
            <div className="font-mono text-[10px] text-ink-muted uppercase">
              JOB {job.id} · {job.progress}%
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <CollapsibleTrigger className="pill-button pill-secondary h-7 px-2.5 text-[11px]">
            <Terminal className="w-3 h-3" aria-hidden="true" />
            <span>Logs</span>
            {effectiveShowLogs ? (
              <ChevronUp className="w-3 h-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            )}
          </CollapsibleTrigger>
          {job.status !== 'running' && onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="text-xs font-mono text-ink-secondary hover:text-ink min-h-8 px-2.5 rounded-md cursor-pointer"
            >
              Cerrar
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <Progress value={job.progress} min={0} max={100} aria-label={job.stage}>
        <ProgressTrack className="h-1.5 w-full rounded-full bg-ground border border-hairline overflow-hidden">
          <ProgressIndicator
            className="h-full transition-all duration-300"
            style={{
              background:
                job.status === 'error'
                  ? 'var(--danger)'
                  : 'linear-gradient(90deg, var(--signal-accent), var(--signal-accent-lift))',
            }}
          />
        </ProgressTrack>
      </Progress>

      {job.error && (
        <div className="p-2.5 rounded-lg bg-danger/10 border border-danger/50 text-xs font-mono text-danger">
          {job.error}
        </div>
      )}

      {job.logs.length > 0 && (
        <CollapsiblePanel>
          <pre className="p-3 rounded-lg bg-ground border border-hairline text-[11px] font-mono text-ink-secondary max-h-48 overflow-y-auto whitespace-pre-wrap m-0">
            {job.logs.join('\n')}
          </pre>
        </CollapsiblePanel>
      )}
    </Collapsible>
  );
};
