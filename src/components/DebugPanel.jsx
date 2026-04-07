import { useState, useEffect } from 'react';
import './DebugPanel.css';

function DebugPanel({ data }) {
  const [fps, setFps] = useState(0);
  const [renderedRows, setRenderedRows] = useState(0);
  const [scrollPosition, setScrollPosition] = useState(0);

  useEffect(() => {
    let lastTime = performance.now();
    let frameCount = 0;

    const measureFPS = () => {
      frameCount++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastTime = now;
      }
      requestAnimationFrame(measureFPS);
    };
    measureFPS();

    const updateRenderedRows = () => {
      const rows = document.querySelectorAll('[data-test-id^="virtual-row-"]');
      setRenderedRows(rows.length);
    };

    const updateScrollPosition = () => {
      const container = document.querySelector('[data-test-id="grid-scroll-container"]');
      if (container) {
        const scrollTop = container.scrollTop;
        const rowHeight = 30; // from Grid
        const rowIndex = Math.floor(scrollTop / rowHeight);
        setScrollPosition(rowIndex);
      }
    };

    const interval = setInterval(() => {
      updateRenderedRows();
      updateScrollPosition();
    }, 100);

    return () => clearInterval(interval);
  }, []);

  return (
    <div data-test-id="debug-panel" className="debug-panel">
      <div data-test-id="debug-fps">FPS: {fps}</div>
      <div data-test-id="debug-rendered-rows">Rendered Rows: {renderedRows}</div>
      <div data-test-id="debug-scroll-position">Row {scrollPosition} / {data.length}</div>
    </div>
  );
}

export default DebugPanel;