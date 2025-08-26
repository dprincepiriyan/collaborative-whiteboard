// src/components/Toolbar.js
import React from 'react';
import styles from './Toolbar.module.css'; // Import the CSS module

const Toolbar = ({ setTool, setColor, setLineWidth, handleClear, currentColor, currentTool, currentWidth }) => {
  return (
    <div className={styles.toolbarContainer}>
      <div className={styles.controlGroup}>
        <label htmlFor="tool" className={styles.label}>Tool:</label>
        <select id="tool" value={currentTool} onChange={(e) => setTool(e.target.value)} className={styles.select}>
          <option value="pen">Pen</option>
          <option value="eraser">Eraser</option>
        </select>
      </div>

      <div className={styles.controlGroup}>
        <label htmlFor="color" className={styles.label}>Color:</label>
        <input type="color" id="color" value={currentColor} onChange={(e) => setColor(e.target.value)} className={styles.colorPicker}/>
      </div>

      <div className={styles.controlGroup}>
        <label htmlFor="width" className={styles.label}>Width:</label>
        <input type="range" id="width" min="1" max="50" value={currentWidth} onChange={(e) => setLineWidth(Number(e.target.value))} />
        <span>{currentWidth}</span>
      </div>

      <button onClick={handleClear} className={styles.clearButton}>
        Clear All
      </button>
    </div>
  );
};

export default Toolbar;