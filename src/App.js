// src/App.js
import React, { useState } from 'react';

// Import the components you created
import Whiteboard from './components/Whiteboard';
import Toolbar from './components/Toolbar';

// Import the styles for this App component
import styles from './App.module.css'; 

function App() {
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(5);

  const handleClear = () => {
    setTool('clear'); 
    setTimeout(() => setTool('pen'), 50); 
  };

  return (
    <div className={styles.appContainer}>
      <h1 className={styles.title}>Collaborative Whiteboard</h1>
      <p className={styles.subtitle}>
        Open this page in another tab or on another device to see the real-time collaboration!
      </p>
      
      <Toolbar 
        setTool={setTool}
        setColor={setColor}
        setLineWidth={setLineWidth}
        handleClear={handleClear}
        currentColor={color}
        currentTool={tool}
        currentWidth={lineWidth}
      />
      
      <Whiteboard 
        tool={tool}
        color={color}
        lineWidth={lineWidth}
      />
    </div>
  );
}

export default App;