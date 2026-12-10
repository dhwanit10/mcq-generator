import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Database, Loader2, Sparkles } from 'lucide-react';

const PHASES = [
  { key: 'retrieve', label: 'Retrieve', Icon: Database },
  { key: 'generate', label: 'Generate', Icon: Sparkles },
  { key: 'validate', label: 'Validate', Icon: CheckCircle2 },
  { key: 'deliver', label: 'Deliver', Icon: Loader2 },
];

export default function ProgressBar({
  status,
  acceptedCount,
  totalRequested,
  elapsedSeconds,
  errorMessage,
  wsStatus,
}) {
  const percentage = totalRequested > 0 ? Math.min(100, Math.round((acceptedCount / totalRequested) * 100)) : 0;

  let statusText = 'Generation in progress';
  let statusSub = 'Batches are being drafted and checked';
  if (status === 'completed') {
    statusText = 'Generation complete';
    statusSub = 'Every validated question is ready below';
  } else if (status === 'partial') {
    statusText = 'Partial result';
    statusSub = 'The retry budget was reached before the full target';
  } else if (status === 'error') {
    statusText = 'Generation stopped';
    statusSub = 'Review the details and try a new configuration';
  } else if (acceptedCount > 0 && acceptedCount < totalRequested) {
    statusText = 'Streaming validated questions';
    statusSub = 'Answers appear here as they pass validation';
  }

  let currentPhase = 1;
  if (wsStatus === 'retrieval_started') currentPhase = 0;
  else if (wsStatus === 'retrieval_completed' || wsStatus === 'generation_started') currentPhase = 1;
  else if (acceptedCount > 0) currentPhase = 3;
  if (status === 'completed' || status === 'partial') currentPhase = PHASES.length;

  const StatusIcon =
    status === 'completed' || status === 'partial'
      ? CheckCircle2
      : status === 'error'
        ? AlertTriangle
        : Loader2;

  return (
    <div className="card run-card">
      <div className="run-top">
        <div className="run-status">
          <span className="run-status-icon">
            <StatusIcon size={20} className={status === 'processing' || status === 'started' ? 'spin' : ''} />
          </span>
          <span>
            <span className="run-status-text">{statusText}</span>
            <p className="run-status-sub">{statusSub}</p>
          </span>
        </div>

        <div className="run-stats">
          <div className="run-stat">
            <span className="run-stat-label"><Clock size={13} /> Elapsed</span>
            <span className="run-stat-value">{elapsedSeconds}s</span>
          </div>
          <div className="run-stat">
            <span className="run-stat-label"><Sparkles size={13} /> Valid questions</span>
            <span className="run-stat-value accent">{acceptedCount} / {totalRequested}</span>
          </div>
        </div>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div className="progress-fill" style={{ width: `${percentage}%` }} />
      </div>

      <div className="phase-strip" style={{ marginTop: 18, marginBottom: 0 }}>
        {PHASES.map((phase, index) => {
          const done = currentPhase > index;
          const active = currentPhase === index;
          return (
            <div key={phase.key} className={`phase ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
              <span className="phase-dot">
                {done ? (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12 5 5 9-10" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              {phase.label}
            </div>
          );
        })}
      </div>

      {errorMessage && (
        <div className="error-banner" role="alert">
          <AlertTriangle size={16} />
          {errorMessage}
        </div>
      )}
    </div>
  );
}
