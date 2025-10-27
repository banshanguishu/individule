import '@ant-design/v5-patch-for-react-19'
import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'

// Development mode: Mount React component directly
const root = document.getElementById('root')
if (root) {
  ReactDOM.createRoot(root).render(
    <React.Suspense fallback={<div>Loading...</div>}>
      <App />
    </React.Suspense>
  )
}
