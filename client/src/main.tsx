import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

window.addEventListener('error', (event) => {
  document.getElementById('root')!.innerHTML =
    `<div style="padding:20px;font-family:monospace;color:red;white-space:pre-wrap">
      <h2>Runtime Error</h2>
      <pre>${event.message}\n\n${event.filename}:${event.lineno}:${event.colno}\n\n${event.error?.stack || ''}</pre>
    </div>`
})

window.addEventListener('unhandledrejection', (event) => {
  document.getElementById('root')!.innerHTML =
    `<div style="padding:20px;font-family:monospace;color:red;white-space:pre-wrap">
      <h2>Unhandled Promise Rejection</h2>
      <pre>${event.reason}</pre>
    </div>`
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
