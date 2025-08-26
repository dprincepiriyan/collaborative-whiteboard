// src/components/Whiteboard.js
import React, { useRef, useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, addDoc, writeBatch, getDocs, query } from 'firebase/firestore';
import styles from './Whiteboard.module.css'; // Import the CSS module

const Whiteboard = ({ tool, color, lineWidth }) => {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const drawingsCollectionRef = collection(db, "drawings");

  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * 0.9 * dpr;
    canvas.height = window.innerHeight * 0.7 * dpr;
    canvas.style.width = `${window.innerWidth * 0.9}px`;
    canvas.style.height = `${window.innerHeight * 0.7}px`;
    const context = canvas.getContext('2d');
    context.scale(dpr, dpr);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    contextRef.current = context;
  }, []);

  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = color;
      contextRef.current.lineWidth = lineWidth;
    }
  }, [color, lineWidth]);

  useEffect(() => {
    const unsubscribe = onSnapshot(drawingsCollectionRef, (snapshot) => {
      const context = contextRef.current;
      context.clearRect(0, 0, context.canvas.width, context.canvas.height);
      snapshot.forEach((doc) => {
        const { x0, y0, x1, y1, color, lineWidth, tool } = doc.data();
        drawLine(context, x0, y0, x1, y1, color, lineWidth, tool);
      });
    });
    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tool === 'clear') {
      clearCanvasAndFirestore();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool]);

  const clearCanvasAndFirestore = async () => {
    const context = contextRef.current;
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);
    const q = query(drawingsCollectionRef);
    const querySnapshot = await getDocs(q);
    const batch = writeBatch(db);
    querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
    });
    await batch.commit();
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    return {
      x: (e.clientX - rect.left) * dpr,
      y: (e.clientY - rect.top) * dpr
    };
  };

  const startDrawing = ({ nativeEvent }) => {
    const { x, y } = getCanvasCoords(nativeEvent);
    contextRef.current.beginPath();
    contextRef.current.moveTo(x, y);
    setIsDrawing(true);
  };

  const finishDrawing = () => {
    contextRef.current.closePath();
    setIsDrawing(false);
  };

  const draw = async ({ nativeEvent }) => {
    if (!isDrawing) return;
    const context = contextRef.current;
    const { x, y } = getCanvasCoords(nativeEvent);
    const lastX = context.currentX || x;
    const lastY = context.currentY || y;
    const currentTool = tool === 'eraser' ? 'eraser' : 'pen';
    const drawColor = currentTool === 'eraser' ? '#111827' : color;
    drawLine(context, lastX, lastY, x, y, drawColor, lineWidth, currentTool);

    await addDoc(drawingsCollectionRef, {
      x0: lastX, y0: lastY, x1: x, y1: y,
      color: drawColor, lineWidth: lineWidth, tool: currentTool,
      timestamp: new Date(),
    });

    context.currentX = x;
    context.currentY = y;
  };

  const drawLine = (ctx, x0, y0, x1, y1, lineColor, lineWidthValue, lineTool) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidthValue;
    ctx.globalCompositeOperation = lineTool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.stroke();
    ctx.closePath();
    ctx.globalCompositeOperation = 'source-over';
  };

  return (
    <canvas
      onMouseDown={startDrawing}
      onMouseUp={finishDrawing}
      onMouseOut={finishDrawing}
      onMouseMove={draw}
      ref={canvasRef}
      className={styles.canvas}
    />
  );
};

export default Whiteboard;