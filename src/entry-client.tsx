import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './components/App';

// 客户端水合
hydrateRoot(
  document.getElementById('root')!,
  <React.StrictMode>
    <App />
  </React.StrictMode>
);