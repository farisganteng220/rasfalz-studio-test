import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Global error listener to prevent silent blank black screens
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    console.error('[RASFALZ OS] Global uncaught error:', event.error || event.message);
    const root = document.getElementById('root');
    if (root && root.children.length === 0) {
      root.innerHTML = `
        <div style="min-height:100vh;background:#0A0A0C;color:#EDEDED;font-family:monospace;padding:32px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;">
          <div style="border:1px solid #D71920;border-radius:16px;padding:24px 32px;max-width:500px;background:#121212;">
            <div style="color:#D71920;font-weight:bold;margin-bottom:12px;font-size:14px;letter-spacing:0.1em;">
              ● SYSTEM RECOVERY // MODULE ERROR
            </div>
            <p style="color:#A1A1AA;font-size:12px;line-height:1.6;margin-bottom:16px;">
              ${event.message || 'An unexpected module execution error occurred.'}
            </p>
            <button onclick="window.location.reload()" style="background:#EDEDED;color:#0A0A0C;border:none;padding:8px 20px;border-radius:8px;font-family:monospace;font-size:11px;font-weight:bold;cursor:pointer;">
              RELOAD SYSTEM
            </button>
          </div>
        </div>
      `;
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
