import React from 'react';
import { BarChart3, Clock, Cpu, Layers3 } from 'lucide-react';
import PlotlyRenderer from './PlotlyRenderer';
import { useTheme } from '../theme-context';

export default function MetricsPanel({ metrics }) {
  const { theme } = useTheme();
  if (!metrics) return null;

  const {
    requested_questions,
    generated_candidates = 0,
    accepted_questions = 0,
    rejected_questions = 0,
    retries = 0,
    concurrency,
    batch_size,
    generation_mode,
    extraction_time_ms = 0,
    prompt_prep_time_ms = 0,
    total_time_ms = 0,
    time_to_first_question_ms,
    time_to_25_questions_ms,
    time_to_50_questions_ms,
    time_to_100_questions_ms,
    batch_latencies_ms = [],
  } = metrics;

  const formatMs = (ms) => (ms != null ? `${(ms / 1000).toFixed(2)}s` : 'N/A');
  const accent = theme === 'dark' ? '#A3495E' : '#6E2233';

  const plotData = batch_latencies_ms.length > 0 ? {
    data: [{
      x: batch_latencies_ms.map((_, i) => `Batch ${i + 1}`),
      y: batch_latencies_ms.map((ms) => Number((ms / 1000).toFixed(2))),
      type: 'bar',
      marker: { color: accent, line: { color: accent, width: 1 } },
    }],
    layout: {
      title: { text: 'Batch generation latency (seconds)', font: { size: 14 } },
      xaxis: { title: 'Batch number' },
      yaxis: { title: 'Latency (s)' },
      margin: { l: 45, r: 20, t: 45, b: 45 },
    },
  } : null;

  return (
    <section className="card metrics-card">
      <div className="card-header">
        <div className="card-title-row">
          <BarChart3 size={20} />
          <h2 className="card-title">Run insights</h2>
        </div>
        <p className="card-subtitle">
          Throughput, timing and execution details for this {generation_mode || 'parallel'} run.
        </p>
      </div>

      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">Total generation time</div>
          <div className="kpi-value accent">{formatMs(total_time_ms)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Time to first question</div>
          <div className="kpi-value">{formatMs(time_to_first_question_ms)}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Accepted / generated</div>
          <div className="kpi-value">{accepted_questions} / {generated_candidates}</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">Rejected / retries</div>
          <div className="kpi-value accent">{rejected_questions} / {retries}</div>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="detail-box">
          <div className="detail-head"><Clock size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Delivery milestones</div>
          <div className="detail-row"><span className="detail-key">Requested questions</span><span className="detail-val">{requested_questions ?? '—'}</span></div>
          <div className="detail-row"><span className="detail-key">Extraction &amp; prep</span><span className="detail-val">{formatMs(extraction_time_ms + prompt_prep_time_ms)}</span></div>
          <div className="detail-row"><span className="detail-key">Time to 25 questions</span><span className="detail-val">{formatMs(time_to_25_questions_ms)}</span></div>
          <div className="detail-row"><span className="detail-key">Time to 50 questions</span><span className="detail-val">{formatMs(time_to_50_questions_ms)}</span></div>
          <div className="detail-row"><span className="detail-key">Time to 100 questions</span><span className="detail-val">{formatMs(time_to_100_questions_ms)}</span></div>
        </div>

        <div className="detail-box">
          <div className="detail-head"><Cpu size={14} style={{ marginRight: 6, verticalAlign: -2 }} />Execution settings</div>
          <div className="detail-row"><span className="detail-key">Mode</span><span className="detail-val">{generation_mode}</span></div>
          <div className="detail-row"><span className="detail-key">Max concurrency</span><span className="detail-val">{concurrency}</span></div>
          <div className="detail-row"><span className="detail-key">Batch size</span><span className="detail-val">{batch_size}</span></div>
          <div className="detail-row"><span className="detail-key">Batches executed</span><span className="detail-val">{batch_latencies_ms.length}</span></div>
          <div className="detail-row"><span className="detail-key">Generated candidates</span><span className="detail-val">{generated_candidates}</span></div>
        </div>
      </div>

      {plotData && (
        <div className="chart-frame">
          <div className="chart-head"><Layers3 size={14} /> Batch latency profile</div>
          <PlotlyRenderer plotData={plotData} />
        </div>
      )}
    </section>
  );
}
