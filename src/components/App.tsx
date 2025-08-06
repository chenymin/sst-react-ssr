import React, { useState } from 'react';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      padding: '20px',
      textAlign: 'center'
    }}>
      <h1>Hello World - SST + Vite + React SSR</h1>
      <p>这是一个使用 SST v3 + Vite + React 的 SSR 应用</p>
      
      <div style={{ margin: '20px 0' }}>
        <button 
          onClick={() => setCount(count + 1)}
          style={{
            padding: '10px 20px',
            fontSize: '16px',
            cursor: 'pointer',
            backgroundColor: '#007ACC',
            color: 'white',
            border: 'none',
            borderRadius: '4px'
          }}
        >
          计数: {count}
        </button>
      </div>
      
      <p style={{ color: '#666' }}>
        点击按钮测试客户端水合是否正常工作
      </p>
    </div>
  );
}

export default App;