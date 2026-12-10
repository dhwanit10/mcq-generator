import React from 'react';
import LatexRenderer from './LatexRenderer';
import VisualRenderer from './VisualRenderer';
import { Award, Bookmark, CheckCircle2, Eye } from 'lucide-react';

export default function QuestionCard({ question, index }) {
  if (!question) return null;

  const {
    question: qText,
    options = [],
    correct_option,
    explanation,
    difficulty,
    bloom_level,
    source_reference,
    has_visual,
    visual_type,
    visual_data,
  } = question;

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <article className="question-card">
      <div className="q-head">
        <div className="q-badges">
          <span className="q-number">Q{index + 1}</span>
          <span className="q-badge">{difficulty || 'medium'}</span>
          <span className="q-badge q-badge--bloom">
            <Award size={12} /> Bloom: {bloom_level || 'apply'}
          </span>
          {(has_visual || visual_type) && (
            <span className="q-badge">
              <Eye size={12} /> {visual_type || 'Visual'}
            </span>
          )}
        </div>

        {source_reference && (
          <span className="q-ref">
            <Bookmark size={13} /> Ref: {source_reference}
          </span>
        )}
      </div>

      <h3 className="q-text">
        <LatexRenderer text={qText} />
      </h3>

      {/* Plotly graphs, SMILES structures and biology images are rendered untouched. */}
      <VisualRenderer
        hasVisual={has_visual}
        visualType={visual_type}
        visualData={visual_data}
        qText={qText}
      />

      <div className="options-list">
        {options.map((opt, i) => {
          const isCorrect = i === correct_option;
          return (
            <div key={i} className={`option ${isCorrect ? 'correct' : ''}`}>
              <span className="option-letter">{optionLabels[i]}</span>
              <div className="option-body">
                <LatexRenderer text={opt} />
              </div>
              {isCorrect && (
                <span className="option-correct-tag">
                  <CheckCircle2 size={15} /> Correct answer
                </span>
              )}
            </div>
          );
        })}
      </div>

      {explanation && (
        <div className="explanation">
          <span className="explanation-label">Explanation:</span>
          <LatexRenderer text={explanation} />
        </div>
      )}
    </article>
  );
}
