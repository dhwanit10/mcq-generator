import React from 'react';
import { Cpu, GraduationCap, Moon, Sun, Zap } from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import { useTheme } from '../theme-context';
import { REPO_URL } from '../constants';

export default function Header({ isHealthy, activeMode }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="app-bar">
      <div className="app-bar-inner">
        {/* Repository shortcut — icon only, as requested */}
        <a
          className="repo-link"
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Open the project repository on GitHub"
          title="View the project on GitHub"
        >
          <GithubIcon size={19} />
        </a>

        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <GraduationCap size={22} strokeWidth={1.9} />
          </span>
          <div>
            <h1 className="brand-name">MCQ Studio</h1>
            <p className="brand-sub">RAG-powered question workspace for Classes 11 &amp; 12</p>
          </div>
        </div>

        <div className="header-actions">
          <span className="mode-badge">
            {activeMode === 'parallel' ? <Zap size={13} /> : <Cpu size={13} />}
            <strong>{activeMode}</strong> mode
          </span>

          <span className={`health-pill ${isHealthy ? '' : 'waiting'}`}>
            <span className={`health-dot ${isHealthy ? 'on' : ''}`} />
            {isHealthy ? 'Backend ready' : 'Connecting'}
          </span>

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
