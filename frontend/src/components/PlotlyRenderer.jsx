import React, { useState } from 'react';
import createPlotlyComponent from 'react-plotly.js/factory';
import Plotly from 'plotly.js-dist-min';
import { ChartNoAxesCombined } from 'lucide-react';
import { useTheme } from '../theme-context';

const Plot = createPlotlyComponent(Plotly);

/**
 * Renders interactive Plotly JSON specs embedded in a question.
 * Parsing behaviour is unchanged; only the frame and palette are themed.
 */
export default function PlotlyRenderer({ plotData, text = '' }) {
  const [hasError, setHasError] = useState(false);
  const { theme } = useTheme();
  let parsedPlot = plotData;

  if (typeof parsedPlot === 'string') {
    try {
      parsedPlot = JSON.parse(parsedPlot);
    } catch {
      /* keep the original value */
    }
  }

  if (!parsedPlot && text && text.includes('"data"') && text.includes('"layout"')) {
    try {
      const match = text.match(/\{[\s\S]*"data"[\s\S]*"layout"[\s\S]*\}/);
      if (match) parsedPlot = JSON.parse(match[0]);
    } catch {
      /* keep rendering without a graph */
    }
  }

  if (hasError || !parsedPlot || !parsedPlot.data || !Array.isArray(parsedPlot.data)) {
    return null;
  }

  const isDark = theme === 'dark';
  const rawLayout = parsedPlot.layout || {};

  const themeLayout = {
    ...rawLayout,
    title: typeof rawLayout.title === 'string' ? { text: rawLayout.title } : rawLayout.title,
    autosize: true,
    paper_bgcolor: isDark ? '#262B25' : '#F8F5EC',
    plot_bgcolor: isDark ? '#2E342C' : '#F2EEE3',
    margin: { l: 45, r: 25, t: 50, b: 45 },
    font: {
      color: isDark ? '#EFEBE0' : '#2B302B',
      family: 'DM Sans, Georgia, system-ui, sans-serif',
      ...(typeof rawLayout.font === 'object' ? rawLayout.font : {}),
    },
    xaxis: {
      title: {
        text:
          typeof rawLayout.xaxis === 'string'
            ? rawLayout.xaxis
            : typeof rawLayout.xaxis?.title === 'string'
              ? rawLayout.xaxis.title
              : rawLayout.xaxis?.title?.text || 'x',
      },
      gridcolor: isDark ? '#40473C' : '#D7D5C8',
      zerolinecolor: isDark ? '#969E91' : '#838A80',
      ...(typeof rawLayout.xaxis === 'object' ? rawLayout.xaxis : {}),
    },
    yaxis: {
      title: {
        text:
          typeof rawLayout.yaxis === 'string'
            ? rawLayout.yaxis
            : typeof rawLayout.yaxis?.title === 'string'
              ? rawLayout.yaxis.title
              : rawLayout.yaxis?.title?.text || 'y',
      },
      gridcolor: isDark ? '#40473C' : '#D7D5C8',
      zerolinecolor: isDark ? '#969E91' : '#838A80',
      ...(typeof rawLayout.yaxis === 'object' ? rawLayout.yaxis : {}),
    },
  };

  const graphTitle = rawLayout.title?.text || (typeof rawLayout.title === 'string' ? rawLayout.title : null);

  return (
    <div className="visual-frame">
      <div className="visual-head">
        <span className="visual-title"><ChartNoAxesCombined size={14} /> Interactive graph</span>
        {graphTitle && <span className="visual-tag">{graphTitle}</span>}
      </div>
      <div className="viz-canvas">
        <Plot
          data={parsedPlot.data}
          layout={themeLayout}
          config={{ displayModeBar: false, responsive: true }}
          style={{ width: '100%', height: '320px' }}
          onError={(err) => {
            console.warn('[PlotlyRenderer] Error:', err);
            setHasError(true);
          }}
        />
      </div>
    </div>
  );
}
