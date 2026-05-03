import React, { useState, useEffect, useRef } from 'react';
import { Item, TelemetryPoint } from '../state/sessionStore';

interface QuestionProps {
  item: Item;
  onSubmit: (value: number, latencyMs: number, kinematics: TelemetryPoint[]) => void;
  disabled: boolean;
}

const Question: React.FC<QuestionProps> = ({ item, onSubmit, disabled }) => {
  const [value, setValue] = useState(3);
  const startTimeRef = useRef<number>(0);
  const kinematicsRef = useRef<TelemetryPoint[]>([]);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    // Reset state for new item
    startTimeRef.current = performance.now();
    kinematicsRef.current = [];
    setValue(3);
  }, [item.id]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    
    kinematicsRef.current.push({
      t: performance.now() - startTimeRef.current,
      x: e.clientX,
      y: e.clientY
    });
  };

  const handlePointerDown = () => {
    isDraggingRef.current = true;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleSubmit = () => {
    const endTime = performance.now();
    const latencyMs = endTime - startTimeRef.current;
    onSubmit(value, latencyMs, kinematicsRef.current);
  };

  return (
    <div 
      style={{ margin: '20px 0', border: '1px solid #ccc', padding: '20px' }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <h3>{item.prompt}</h3>
      <div style={{ margin: '20px 0' }}>
        <input 
          type="range" 
          min="1" 
          max="5" 
          step="1" 
          value={value} 
          onPointerDown={handlePointerDown}
          onChange={(e) => setValue(parseInt(e.target.value))}
          disabled={disabled}
          style={{ width: '100%', height: '40px', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
          <span>Strongly Disagree</span>
          <span>Neutral</span>
          <span>Strongly Agree</span>
        </div>
      </div>
      <button 
        onClick={handleSubmit} 
        disabled={disabled}
        style={{ padding: '10px 20px', cursor: 'pointer', marginTop: '20px' }}
      >
        Submit Answer
      </button>
      
      <div style={{ marginTop: '20px', fontSize: '0.8rem', color: '#888' }}>
        Captured Points: {kinematicsRef.current.length}
      </div>
    </div>
  );
};

export default Question;
