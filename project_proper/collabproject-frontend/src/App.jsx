import AuthWorkspace from './auth/components/AuthWorkspace'
import './App.css'

function App() {
  return (
    <main className="app-shell">
      <header className="hero">
        <h1>Hello!</h1>
        <p className="hero-copy">Put some text here mwuahahahah</p>
      </header>

      <AuthWorkspace />

      <div className="hint">
        <p>
          API base URL uses <strong>VITE_API_URL</strong>, defaulting to
          <strong> http://localhost:8000</strong>.
        </p>
      </div>
    </main>
  )
}

export default App