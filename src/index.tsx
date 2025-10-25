import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import 'bootstrap/dist/css/bootstrap.min.css';

// ✅ Create a root using the new React 18 API
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

// ✅ Render the app inside StrictMode
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);


