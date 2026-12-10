import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import NotesUploadForm from './components/NotesUploadForm';
import GenerationForm from './components/GenerationForm';
import ProgressBar from './components/ProgressBar';
import QuestionCard from './components/QuestionCard';
import MetricsPanel from './components/MetricsPanel';
import {
  BookOpen,
  CheckCircle2,
  Database,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000';
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || API_BASE_URL.replace(/^http/, 'ws');

export default function App() {
  // ── App-level tab ──
  const [activeTab, setActiveTab] = useState('generate'); // 'index' | 'generate'

  // ── Backend health ──
  const [isHealthy, setIsHealthy] = useState(false);

  // ── Generation job state ──
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setJobId] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | started | processing | completed | partial | error
  const [totalRequested, setTotalRequested] = useState(0);
  const [acceptedQuestions, setAcceptedQuestions] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activeMode, setActiveMode] = useState('parallel');
  const [wsStatus, setWsStatus] = useState(null); // retrieval_started | retrieval_completed | generation_started | null

  const wsRef = useRef(null);
  const timerRef = useRef(null);

  // ── Health check on mount & periodic keep-alive ping every 14 minutes ──
  useEffect(() => {
    checkHealth();

    const FOURTEEN_MINUTES_MS = 14 * 60 * 1000;
    const interval = setInterval(() => {
      console.log('[Health] Periodic 14-min keep-alive ping');
      checkHealth();
    }, FOURTEEN_MINUTES_MS);

    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/health`);
      if (res.ok) {
        const data = await res.json();
        setIsHealthy(data.status === 'ok');
      } else {
        setIsHealthy(false);
      }
    } catch {
      setIsHealthy(false);
    }
  };

  // ── Elapsed timer ──
  useEffect(() => {
    if (status === 'processing' || status === 'started') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  // ── Form submission handler ──
  const handleStartGeneration = async (formDataParams) => {
    const {
      mode,
      file,
      subject,
      topic,
      numberOfQuestions,
      difficulty,
      bloomLevel,
      generationMode,
      questionsPerBatch,
      maxConcurrentRequests,
    } = formDataParams;

    setIsSubmitting(true);
    setStatus('started');
    setAcceptedQuestions([]);
    setMetrics(null);
    setErrorMessage(null);
    setElapsedSeconds(0);
    setActiveMode(generationMode);
    setTotalRequested(numberOfQuestions);
    setWsStatus(null);

    try {
      let response;

      if (mode === 'pdf') {
        // ── Direct PDF Upload ──
        const formData = new FormData();
        formData.append('file', file);
        formData.append('number_of_questions', numberOfQuestions);
        formData.append('difficulty', difficulty);
        formData.append('bloom_level', bloomLevel);
        formData.append('question_type', 'mcq');
        formData.append('generation_mode', generationMode);
        formData.append('questions_per_batch', questionsPerBatch);
        formData.append('max_concurrent_requests', maxConcurrentRequests);

        response = await fetch(`${API_BASE_URL}/api/v1/generate-mcqs`, {
          method: 'POST',
          body: formData,
        });
      } else {
        // ── RAG Notes Generation (JSON body) ──
        const payload = {
          subject,
          topic: topic || null,
          number_of_questions: numberOfQuestions,
          difficulty,
          bloom_level: bloomLevel,
          question_type: 'mcq',
          generation_mode: generationMode,
          questions_per_batch: questionsPerBatch,
          max_concurrent_requests: maxConcurrentRequests,
        };

        response = await fetch(`${API_BASE_URL}/api/v1/generate-mcqs-from-notes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ detail: 'Failed to initiate job' }));
        throw new Error(errData.detail || 'Failed to submit generation request.');
      }

      const data = await response.json();
      setJobId(data.job_id);
      setStatus('processing');
      setIsSubmitting(false);

      // Connect to WebSocket (same path for both modes)
      connectWebSocket(data.job_id);
    } catch (err) {
      setIsSubmitting(false);
      setStatus('error');
      setErrorMessage(err.message || 'Error starting generation job.');
    }
  };

  // ── WebSocket connection ──
  const connectWebSocket = (currentJobId) => {
    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket(`${WS_BASE_URL}/api/v1/ws/generate/${currentJobId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log(`[WS] Connected to job: ${currentJobId}`);
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);

        switch (msg.event) {
          case 'retrieval_started':
            setWsStatus('retrieval_started');
            break;

          case 'retrieval_completed':
            setWsStatus('retrieval_completed');
            break;

          case 'generation_started':
            setWsStatus('generation_started');
            setTotalRequested(msg.total_requested || totalRequested);
            if (msg.generation_mode) setActiveMode(msg.generation_mode);
            break;

          case 'question':
            if (msg.question) {
              setAcceptedQuestions((prev) => {
                const exists = prev.some((q) => q.question === msg.question.question);
                return exists ? prev : [...prev, msg.question];
              });
            }
            break;

          case 'completed':
            setStatus('completed');
            setWsStatus(null);
            if (msg.metrics) setMetrics(msg.metrics);
            fetchJobMetrics(currentJobId);
            ws.close();
            break;

          case 'partial':
            setStatus('partial');
            setWsStatus(null);
            if (msg.metrics) setMetrics(msg.metrics);
            fetchJobMetrics(currentJobId);
            ws.close();
            break;

          case 'error':
            setStatus('error');
            setWsStatus(null);
            setErrorMessage(msg.message || 'An error occurred during generation.');
            ws.close();
            break;

          default:
            break;
        }
      } catch (e) {
        console.error('[WS] Error parsing message:', e);
      }
    };

    ws.onerror = (err) => console.error('[WS] Error:', err);
    ws.onclose = () => console.log('[WS] Connection closed.');
  };

  // ── Fetch final metrics from REST ──
  const fetchJobMetrics = async (currentJobId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/job/${currentJobId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch (e) {
      console.error('Failed to fetch job metrics:', e);
    }
  };

  // ── Reset ──
  const handleReset = () => {
    if (wsRef.current) wsRef.current.close();
    setJobId(null);
    setStatus('idle');
    setAcceptedQuestions([]);
    setMetrics(null);
    setErrorMessage(null);
    setElapsedSeconds(0);
    setWsStatus(null);
  };

  const isGenerating = status !== 'idle';

  return (
    <div className="app-shell">
      <Header isHealthy={isHealthy} activeMode={activeMode} />

      <div className="app-body">
        <main className="workspace">
          {!isGenerating && (
            <div className="tab-bar" role="tablist" aria-label="Workspace sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'generate'}
                className={`tab-btn ${activeTab === 'generate' ? 'active' : ''}`}
                onClick={() => setActiveTab('generate')}
              >
                <Sparkles size={16} /> Generate MCQs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'index'}
                className={`tab-btn ${activeTab === 'index' ? 'active' : ''}`}
                onClick={() => setActiveTab('index')}
              >
                <Database size={16} /> Index notes
              </button>
            </div>
          )}

          {/* ── Idle: setup views ── */}
          {!isGenerating && activeTab === 'generate' && (
            <>
              <div className="page-head">
                <h1 className="page-title">Create a question set</h1>
                <p className="page-subtitle">
                  Grounded in your indexed notes, checked line by line, and delivered as each question is ready.
                </p>
                <div className="head-badges">
                  <span className="soft-badge"><BookOpen size={13} /> Classes 11 &amp; 12</span>
                  <span className="soft-badge"><ShieldCheck size={13} /> Four-layer validation</span>
                </div>
              </div>

              <GenerationForm onSubmit={handleStartGeneration} isSubmitting={isSubmitting} />
            </>
          )}

          {!isGenerating && activeTab === 'index' && (
            <>
              <div className="page-head">
                <h1 className="page-title">Build your knowledge base</h1>
                <p className="page-subtitle">
                  Add study material once. From then on, any session can retrieve from it without re-uploading.
                </p>
                <div className="head-badges">
                  <span className="soft-badge"><Database size={13} /> Persistent vector store</span>
                  <span className="soft-badge"><ShieldCheck size={13} /> Duplicate detection</span>
                </div>
              </div>

              <NotesUploadForm apiBase={API_BASE_URL} />
            </>
          )}

          {/* ── Live: generation view ── */}
          {isGenerating && (
            <>
              <div className="page-head">
                <h1 className="page-title">Your questions are on the way</h1>
                <p className="page-subtitle">
                  Each answer is checked before it appears below. Timing insights arrive when the run finishes.
                </p>
              </div>

              <div className="run-bar">
                <button type="button" className="btn btn-quiet" onClick={handleReset}>
                  <RefreshCw size={14} /> New configuration
                </button>

                {wsStatus && wsStatus !== 'generation_started' && (
                  <span className="phase-pill">
                    <Database size={14} />
                    {wsStatus === 'retrieval_started'
                      ? 'Retrieving evidence from your notes...'
                      : 'Evidence ready — starting generation'}
                  </span>
                )}
              </div>

              <ProgressBar
                status={status}
                acceptedCount={acceptedQuestions.length}
                totalRequested={totalRequested}
                elapsedSeconds={elapsedSeconds}
                errorMessage={errorMessage}
                wsStatus={wsStatus}
              />

              {metrics && <MetricsPanel metrics={metrics} />}

              {acceptedQuestions.length > 0 && (
                <section>
                  <div className="questions-head">
                    <h2 className="questions-title">Validated questions ({acceptedQuestions.length})</h2>
                    {(status === 'processing' || status === 'started') && (
                      <span className="live-badge"><span className="health-dot" /> Real-time stream active</span>
                    )}
                    {(status === 'completed' || status === 'partial') && (
                      <span className="soft-badge">
                        <CheckCircle2 size={14} />
                        {status === 'completed' ? 'Generation complete' : 'Partial — retry budget reached'}
                      </span>
                    )}
                  </div>

                  <div className="question-list">
                    {acceptedQuestions.map((q, idx) => (
                      <QuestionCard key={idx} question={q} index={idx} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
