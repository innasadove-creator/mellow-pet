import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/unbounded/wght.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/playfair-display/cyrillic-600-italic.css';
import '@fontsource/playfair-display/latin-600-italic.css';
import './styles/global.css';
import './styles/pages.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
