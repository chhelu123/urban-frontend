import React from 'react'
import ReactDOM from 'react-dom/client'
// Pre-launch: the site is a static waitlist page. To bring back the full app
// (booking, login, dashboard), render <App /> from './App.jsx' again.
import Waitlist from './pages/Waitlist.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Waitlist />
  </React.StrictMode>,
)
