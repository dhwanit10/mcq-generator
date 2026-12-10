import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Database,
  FileText,
  SlidersHorizontal,
  Upload,
  Zap,
} from 'lucide-react';

export default function GenerationForm({ onSubmit, isSubmitting }) {
  // Source mode
  const [sourceMode, setSourceMode] = useState('pdf'); // 'pdf' | 'notes'

  // PDF mode
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Notes/RAG mode
  const [subject, setSubject] = useState('maths');
  const [topic, setTopic] = useState('');

  // Common params
  const [numberOfQuestions, setNumberOfQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState('medium');
  const [bloomLevel, setBloomLevel] = useState('apply');
  const [generationMode, setGenerationMode] = useState('parallel');
  const [questionsPerBatch, setQuestionsPerBatch] = useState(10);
  const [maxConcurrentRequests, setMaxConcurrentRequests] = useState(5);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped && dropped.type === 'application/pdf') setFile(dropped);
  };

  const isSubmitDisabled = isSubmitting || (sourceMode === 'pdf' && !file);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isSubmitDisabled) return;

    const common = {
      numberOfQuestions: Number(numberOfQuestions),
      difficulty,
      bloomLevel,
      generationMode,
      questionsPerBatch: Number(questionsPerBatch),
      maxConcurrentRequests: Number(maxConcurrentRequests),
    };

    if (sourceMode === 'pdf') {
      onSubmit({ mode: 'pdf', file, ...common });
    } else {
      onSubmit({ mode: 'notes', subject, topic: topic.trim() || null, ...common });
    }
  };

  return (
    <form className="card" onSubmit={handleFormSubmit}>
      <div className="card-header">
        <div className="card-title-row">
          <FileText size={20} />
          <h2 className="card-title">Configure your session</h2>
        </div>
        <p className="card-subtitle">
          Pick a source, set the level, and let the pipeline do the rest. Every question is validated before it reaches you.
        </p>
      </div>

      {/* Source mode */}
      <div className="section">
        <span className="section-label">Generation source</span>
        <div className="segmented">
          <button
            type="button"
            className={`segmented-btn ${sourceMode === 'pdf' ? 'active' : ''}`}
            onClick={() => setSourceMode('pdf')}
          >
            <Upload size={15} />
            Upload PDF
          </button>
          <button
            type="button"
            className={`segmented-btn ${sourceMode === 'notes' ? 'active' : ''}`}
            onClick={() => setSourceMode('notes')}
          >
            <Database size={15} />
            From indexed notes
          </button>
        </div>
        <p className="hint">
          {sourceMode === 'pdf'
            ? 'Text is extracted on the fly and sent straight to the model.'
            : 'Retrieves evidence from notes already indexed — no re-upload needed.'}
        </p>
      </div>

      {/* PDF upload */}
      {sourceMode === 'pdf' && (
        <div className="section">
          <label className="field-label" htmlFor="gen-pdf-file-input">
            PDF study material <span className="required">*</span>
          </label>
          <div
            className={`dropzone ${file ? 'has-file' : ''} ${isDragging ? 'has-file' : ''}`}
            onClick={() => document.getElementById('gen-pdf-file-input').click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                document.getElementById('gen-pdf-file-input').click();
              }
            }}
          >
            <input
              id="gen-pdf-file-input"
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              onClick={(e) => e.stopPropagation()}
              style={{ display: 'none' }}
            />
            {file ? (
              <span className="file-chip">
                <CheckCircle2 size={18} />
                {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </span>
            ) : (
              <>
                <span className="dropzone-icon"><Upload size={21} /></span>
                <span className="dropzone-title">Drop your PDF here, or click to browse</span>
                <span className="dropzone-sub">Textbooks, lecture notes and research papers (.pdf)</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notes / RAG fields */}
      {sourceMode === 'notes' && (
        <div className="section">
          <span className="section-label">Knowledge base</span>
          <div className="field-grid">
            <div className="field">
              <label className="field-label" htmlFor="gen-subject">
                Subject <span className="required">*</span>
              </label>
              <select id="gen-subject" className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option value="maths">Maths</option>
                <option value="chemistry">Chemistry</option>
                <option value="physics">Physics</option>
                <option value="biology">Biology</option>
              </select>
              <p className="field-hint">Must match the subject used when indexing.</p>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="gen-topic">
                Topic <span className="optional">(optional)</span>
              </label>
              <input
                id="gen-topic"
                className="input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. integration, thermodynamics"
              />
              <p className="field-hint">Narrows retrieval to a specific topic.</p>
            </div>
          </div>
        </div>
      )}

      {/* Question settings */}
      <div className="section">
        <span className="section-label">Question settings</span>
        <div className="field-grid four">
          <div className="field">
            <label className="field-label" htmlFor="gen-count">Number of questions</label>
            <input
              id="gen-count"
              className="input"
              type="number"
              min="1"
              max="500"
              value={numberOfQuestions}
              onChange={(e) => setNumberOfQuestions(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="gen-difficulty">Difficulty</label>
            <select id="gen-difficulty" className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="gen-bloom">Bloom's level</label>
            <select id="gen-bloom" className="select" value={bloomLevel} onChange={(e) => setBloomLevel(e.target.value)}>
              <option value="remember">Remember</option>
              <option value="understand">Understand</option>
              <option value="apply">Apply</option>
              <option value="analyze">Analyze</option>
              <option value="evaluate">Evaluate</option>
              <option value="create">Create</option>
            </select>
          </div>
          <div className="field">
            <span className="field-label">Execution mode</span>
            <div className="segmented">
              <button
                type="button"
                className={`segmented-btn ${generationMode === 'parallel' ? 'active' : ''}`}
                onClick={() => setGenerationMode('parallel')}
              >
                <Zap size={14} /> Parallel
              </button>
              <button
                type="button"
                className={`segmented-btn ${generationMode === 'sequential' ? 'active' : ''}`}
                onClick={() => setGenerationMode('sequential')}
              >
                <SlidersHorizontal size={14} /> Sequential
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced settings */}
      <div className="advanced">
        <button
          type="button"
          className={`advanced-toggle ${isAdvancedOpen ? 'open' : ''}`}
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          aria-expanded={isAdvancedOpen}
        >
          <SlidersHorizontal size={15} />
          {isAdvancedOpen ? 'Hide concurrency & batch settings' : 'Tune concurrency & batch settings'}
          <ChevronDown size={15} />
        </button>

        {isAdvancedOpen && (
          <div className="advanced-panel">
            <div className="range-grid">
              <div>
                <div className="range-head">
                  <span>Questions per batch</span>
                  <span className="range-value">{questionsPerBatch}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={questionsPerBatch}
                  onChange={(e) => setQuestionsPerBatch(e.target.value)}
                  aria-label="Questions per batch"
                />
              </div>
              <div>
                <div className="range-head">
                  <span>Max concurrent requests</span>
                  <span className="range-value">{maxConcurrentRequests}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={maxConcurrentRequests}
                  onChange={(e) => setMaxConcurrentRequests(e.target.value)}
                  aria-label="Max concurrent requests"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 22 }}>
        <button type="submit" className="btn btn-primary btn-block primary-action" disabled={isSubmitDisabled}>
          {isSubmitting ? <SlidersHorizontal size={18} className="spin" /> : <Zap size={18} />}
          {isSubmitting
            ? 'Starting your session...'
            : sourceMode === 'pdf'
              ? 'Generate from PDF'
              : 'Generate from indexed notes'}
        </button>
        <p className="form-footer-note">Live question streaming · Four-layer validation · Rich visual rendering</p>
      </div>
    </form>
  );
}
