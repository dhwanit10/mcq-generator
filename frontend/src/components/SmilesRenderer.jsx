import React, { useEffect, useRef, useState } from 'react';
import SmilesDrawer from 'smiles-drawer';
import { FlaskConical } from 'lucide-react';
import { useTheme } from '../theme-context';

/**
 * Depicts molecular structures with SmilesDrawer. The drawing logic is
 * unchanged — only atom colours follow the active theme.
 */
export default function SmilesRenderer({ smiles }) {
  const containerRef = useRef(null);
  const [errorState, setErrorState] = useState({ smiles: null, failed: false });
  const { theme } = useTheme();
  const error = errorState.smiles === smiles && errorState.failed;

  useEffect(() => {
    if (!smiles || !containerRef.current) return;

    const isDark = theme === 'dark';
    const base = isDark ? '#EFEBE0' : '#2B302B';
    const accent = isDark ? '#A3495E' : '#6E2233';
    const sage = isDark ? '#A3AF9E' : '#8B9689';

    try {
      const drawerWidth = 360;
      const drawerHeight = 240;

      const drawer = new SmilesDrawer.SvgDrawer({
        width: drawerWidth,
        height: drawerHeight,
        bondThickness: 1.5,
        padding: 20,
        themes: {
          light: {
            C: base,
            O: accent,
            N: base,
            F: base,
            CL: base,
            BR: sage,
            I: sage,
            P: sage,
            S: sage,
            B: base,
            SI: base,
            H: base,
            BACKGROUND: 'transparent',
          },
        },
      });

      SmilesDrawer.parse(
        smiles,
        (tree) => {
          try {
            const svg = drawer.draw(tree, null, 'light');
            if (containerRef.current && svg) {
              svg.style.width = '100%';
              svg.style.height = 'auto';
              svg.style.maxWidth = `${drawerWidth}px`;
              svg.style.maxHeight = `${drawerHeight}px`;
              svg.style.display = 'block';
              svg.style.margin = '0 auto';

              containerRef.current.innerHTML = '';
              containerRef.current.appendChild(svg);
            }
          } catch (err) {
            console.warn('[SmilesRenderer] Render error:', err);
            setErrorState({ smiles, failed: true });
          }
        },
        (err) => {
          console.warn('[SmilesRenderer] Parse error for SMILES:', smiles, err);
          setErrorState({ smiles, failed: true });
        },
      );
    } catch (e) {
      console.warn('[SmilesRenderer] Init error:', e);
      setErrorState({ smiles, failed: true });
    }
  }, [smiles, theme]);

  if (!smiles) return null;

  return (
    <div className="visual-frame">
      <div className="visual-head">
        <span className="visual-title"><FlaskConical size={14} /> Chemical structure</span>
        <span className="smiles-code">{smiles}</span>
      </div>

      <div className="molecule" ref={containerRef}>
        {error ? (
          <span className="visual-message">
            Structure unavailable for <code>{smiles}</code>
          </span>
        ) : (
          <span className="visual-message">Depicting molecular structure...</span>
        )}
      </div>
    </div>
  );
}
