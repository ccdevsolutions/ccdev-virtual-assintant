import React from 'react';

// Minimal test component to isolate issues
const TestApp = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Test App</h1>
      <p>If you can see this, React is working properly.</p>
      <button onClick={() => alert('Click works!')}>
        Test Button
      </button>
    </div>
  );
};

export default TestApp;