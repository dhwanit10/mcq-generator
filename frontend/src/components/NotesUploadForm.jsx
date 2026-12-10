import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, FileText, Loader2, Upload } from 'lucide-react';

export default function NotesUploadForm({ apiBase }) {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('maths');
  const [topic, setTopic] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setError(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped && dropped.type === 'application/pdf') {
      setFile(dropped);
      setResult(null);
      setError(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setResult(null);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);
    if (topic.trim()) formData.append('topic', topic.trim().toLowerCase());
    if (documentTitle.trim()) formData.append('document_title', documentTitle.trim());

    try {
      const response = await fetch(`${apiBase}/api/v1/notes/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Upload failed.');
      setResult(data);
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form className="card" onSubmit={handleUpload}>
      <div className="card-header">
        <div className="card-title-row">
          <Database size={20} />
          <h2 className="card-title">Index study notes</h2>
        </div>
        <p className="card-subtitle">
          Extract, chunk and embed a PDF into the vector store. Once indexed, generate MCQs from it any time without uploading again.
        </p>
      </div>

      <div className="section">
        <span className="section-label">Document details</span>
        <div className="field-grid three">
          <div className="field">
            <label className="field-label" htmlFor="notes-subject">
              Subject <span className="required">*</span>
            </label>
            <select id="notes-subject" className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="maths">Maths</option>
              <option value="chemistry">Chemistry</option>
              <option value="physics">Physics</option>
              <option value="biology">Biology</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="notes-topic">
              Topic <span className="optional">(optional)</span>
            </label>
            <input
              id="notes-topic"
              className="input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. integration, thermodynamics"
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="notes-title">
              Document title <span className="optional">(optional)</span>
            </label>
            <input
              id="notes-title"
              className="input"
              type="text"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              placeholder="e.g. Physics Chapter 3"
            />
          </div>
        </div>
      </div>

      <div className="section">
        <label className="field-label" htmlFor="notes-file-input">
          PDF document <span className="required">*</span>
        </label>
        <div
          className={`dropzone ${file ? 'has-file' : ''} ${isDragging ? 'has-file' : ''}`}
          onClick={() => document.getElementById('notes-file-input').click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              document.getElementById('notes-file-input').click();
            }
          }}
        >
          <input
            id="notes-file-input"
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
              <span className="dropzone-title">Drop a PDF here, or click to browse</span>
              <span className="dropzone-sub">Study notes, textbooks and chapter PDFs</span>
            </>
          )}
        </div>
      </div>

      <button type="submit" className="btn btn-primary btn-block primary-action" disabled={!file || isUploading}>
        {isUploading ? <Loader2 size={18} className="spin" /> : <FileText size={18} />}
        {isUploading ? 'Extracting, embedding and indexing...' : 'Index document into vector store'}
      </button>

      {result && (
        <div className="result-panel">
          <div className="result-head">
            <CheckCircle2 size={17} />
            {result.status === 'already_indexed' ? 'Already in the knowledge base' : 'Indexed successfully'}
          </div>
          <div className="result-grid">
            {[
              ['Document', result.document_title],
              ['Subject', result.subject],
              ['Topic', result.topic || '—'],
              ['Pages', result.total_pages],
              ['Chunks', result.total_chunks],
              ['Doc ID', result.document_id],
            ].map(([key, value]) => (
              <div className="result-cell" key={key}>
                <div className="result-key">{key}</div>
                <div className="result-value">{String(value)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="error-panel" role="alert">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}
    </form>
  );
}
