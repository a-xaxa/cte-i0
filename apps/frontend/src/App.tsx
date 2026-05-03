import React from 'react';
import { useSessionStore } from './state/sessionStore';
import Question from './components/Question';

const App: React.FC = () => {
  const { sessionId, currentItem, isFinished, isLoading, result, startSession, submitAnswer, unlockResults } = useSessionStore();

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>CTE Personality Assessment</h1>
      
      {!sessionId && !isFinished && (
        <div>
          <p>Welcome to the assessment. Click below to begin.</p>
          <button 
            onClick={() => startSession('web-client')} 
            disabled={isLoading}
            style={{ padding: '10px 20px', fontSize: '1.2rem', cursor: 'pointer' }}
          >
            {isLoading ? 'Loading...' : 'Start Assessment'}
          </button>
        </div>
      )}

      {sessionId && currentItem && (
        <div>
          <p style={{ color: '#666' }}>Session ID: {sessionId}</p>
          <Question 
            item={currentItem} 
            onSubmit={submitAnswer} 
            disabled={isLoading} 
          />
        </div>
      )}

      {isFinished && (
        <div style={{ textAlign: 'left' }}>
          <h2>Assessment Complete</h2>
          {result ? (
            <div>
              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
                <h3>Your OCEAN Profile</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {Object.entries(result.scores).map(([trait, score]) => (
                    <li key={trait} style={{ margin: '10px 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <span style={{ textTransform: 'capitalize' }}>{trait.replace('_', ' ')}:</span>
                        <strong>{score}</strong>
                      </div>
                      <div style={{ background: '#ddd', height: '10px', width: '100%', borderRadius: '5px' }}>
                        <div style={{ 
                          background: '#4CAF50', 
                          height: '100%', 
                          width: `${score * 100}%`, 
                          borderRadius: '5px'
                        }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {!result.is_paid ? (
                <div style={{ 
                  marginTop: '30px', 
                  padding: '20px', 
                  border: '2px dashed #4CAF50', 
                  textAlign: 'center',
                  background: '#f0fff0'
                }}>
                  <h3>Unlock Deep Insights</h3>
                  <p>Get your projected MBTI, DiSC, and Enneagram types + a full behavioral analysis.</p>
                  <button 
                    onClick={unlockResults}
                    disabled={isLoading}
                    style={{ 
                      padding: '15px 30px', 
                      fontSize: '1.1rem', 
                      background: '#4CAF50', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    {isLoading ? 'Processing...' : 'Unlock Extended Report ($9.99)'}
                  </button>
                </div>
              ) : (
                <div style={{ marginTop: '30px' }}>
                  <div style={{ background: '#e8f5e9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                    <h3>Extended Insights (Unlocked)</h3>
                    {result.projections && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                          <strong>MBTI:</strong> {result.projections.mbti.type} 
                          <span style={{ color: '#666', fontSize: '0.8rem' }}> (Conf: {Math.round(result.projections.mbti.confidence * 100)}%)</span>
                        </div>
                        <div>
                          <strong>DiSC:</strong> {result.projections.disc.primary}
                          <span style={{ color: '#666', fontSize: '0.8rem' }}> (Conf: {Math.round(result.projections.disc.confidence * 100)}%)</span>
                        </div>
                        <div>
                          <strong>Enneagram:</strong> Type {result.projections.enneagram.type}
                          <span style={{ color: '#666', fontSize: '0.8rem' }}> (Conf: {Math.round(result.projections.enneagram.confidence * 100)}%)</span>
                        </div>
                      </div>
                    )}
                    <div style={{ marginTop: '20px', borderTop: '1px solid #ccc', paddingTop: '10px' }}>
                      <strong>Deep Analysis:</strong>
                      <p>{result.extended_analysis}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p>Calculating results...</p>
          )}
          
          <button 
            onClick={() => window.location.reload()}
            style={{ padding: '10px 20px', cursor: 'pointer', marginTop: '20px' }}
          >
            Start New Test
          </button>
        </div>
      )}

      {isLoading && <p>Processing...</p>}
    </div>
  );
};

export default App;
