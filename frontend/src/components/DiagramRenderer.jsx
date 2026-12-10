import React, { useState } from 'react';
import { Image as ImageIcon, ImageOff } from 'lucide-react';

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_API_URL || 'http://localhost:8000';

/**
 * Renders biology diagrams from the backend image pool or remote fallbacks.
 * Resolution and failure handling are unchanged.
 */
export default function DiagramRenderer({ diagramName, diagramLinks = [], keywords = [] }) {
  const [failedLinks, setFailedLinks] = useState({});

  const links = Array.isArray(diagramLinks)
    ? diagramLinks.filter(Boolean)
    : diagramLinks ? [diagramLinks] : [];

  const resolveUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const handleImageError = (link) => {
    setFailedLinks((prev) => ({ ...prev, [link]: true }));
  };

  return (
    <div className="visual-frame">
      <div className="visual-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="visual-title"><ImageIcon size={14} /> Biological diagram</span>
          {diagramName && <span className="visual-tag">{diagramName}</span>}
        </div>
        {keywords?.length > 0 && (
          <div className="visual-keywords">
            {keywords.slice(0, 3).map((kw, i) => (
              <span className="visual-keyword" key={i}>{kw}</span>
            ))}
          </div>
        )}
      </div>

      {links.length > 0 ? (
        <div className="image-grid">
          {links.map((link, idx) => {
            if (failedLinks[link]) {
              return (
                <div className="image-fallback" key={idx}>
                  <ImageOff size={21} />
                  <span className="image-fallback-title">{diagramName || 'Diagram could not be loaded'}</span>
                  <span className="image-fallback-src">Source: {link}</span>
                </div>
              );
            }
            return (
              <div className="image-tile" key={idx}>
                <img
                  src={resolveUrl(link)}
                  alt={diagramName || `Diagram ${idx + 1}`}
                  loading="eager"
                  onError={() => handleImageError(link)}
                />
                {links.length > 1 && <span className="image-caption">Figure {idx + 1}</span>}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-visual">
          <ImageOff size={17} />
          No relevant images found for this question
        </div>
      )}
    </div>
  );
}
