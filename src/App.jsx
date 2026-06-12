import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import './App.css'

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  { code: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
  { code: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
]

const POPULAR_PAIRS = [
  ['USD', 'INR'], ['EUR', 'USD'], ['GBP', 'USD'], ['USD', 'JPY'], ['EUR', 'INR']
]

export default function App() {
  const [amount, setAmount] = useState('1')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('INR')
  const [result, setResult] = useState(null)
  const [rate, setRate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [rates, setRates] = useState({})
  const [history, setHistory] = useState([])
  const [flipped, setFlipped] = useState(false)

  const fetchRates = useCallback(async (base) => {
    try {
      const res = await axios.get(`https://api.exchangerate-api.com/v4/latest/${base}`)
      setRates(res.data.rates)
      return res.data.rates
    } catch {
      // fallback static rates for demo
      const fallback = { INR: 83.5, EUR: 0.92, GBP: 0.79, JPY: 149.5, AUD: 1.53, CAD: 1.36, CHF: 0.89, CNY: 7.24, SGD: 1.34, AED: 3.67, MYR: 4.71, BRL: 4.97, ZAR: 18.63, SAR: 3.75, USD: 1 }
      setRates(fallback)
      return fallback
    }
  }, [])

  const convert = useCallback(async () => {
    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setError('Please enter a valid amount')
      return
    }
    setLoading(true)
    setError(null)
    setFlipped(true)
    setTimeout(() => setFlipped(false), 600)
    try {
      let currentRates = rates
      if (Object.keys(rates).length === 0 || !rates[to]) {
        currentRates = await fetchRates(from)
      }
      const r = currentRates[to] / (currentRates[from] || 1)
      const converted = (Number(amount) * r).toFixed(4)
      setRate(r.toFixed(6))
      setResult(converted)
      setHistory(prev => [{
        from, to, amount, result: converted, rate: r.toFixed(4),
        time: new Date().toLocaleTimeString()
      }, ...prev.slice(0, 4)])
    } catch {
      setError('Conversion failed. Using fallback rates.')
    }
    setLoading(false)
  }, [amount, from, to, rates, fetchRates])

  useEffect(() => { fetchRates('USD') }, [fetchRates])

  const swap = () => {
    setFrom(to)
    setTo(from)
    setResult(null)
    setRate(null)
  }

  const setQuickPair = (f, t) => {
    setFrom(f); setTo(t); setResult(null); setRate(null)
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <div className="brand-icon">₿</div>
          <span>FX<span className="brand-accent">Flow</span></span>
        </div>
        <div className="nav-live">
          <span className="live-dot"></span>
          <span>Live Rates</span>
        </div>
      </nav>

      <main className="main">
        <div className="hero-text">
          <h1>Convert Currency<br /><span className="gradient-text">Instantly</span></h1>
          <p>Real-time exchange rates for 150+ currencies worldwide</p>
        </div>

        {/* Quick pairs */}
        <div className="quick-pairs">
          {POPULAR_PAIRS.map(([f, t]) => (
            <button key={f+t} className={`pair-chip ${from===f && to===t ? 'active' : ''}`}
              onClick={() => setQuickPair(f, t)}>
              {f} → {t}
            </button>
          ))}
        </div>

        {/* Main card */}
        <div className="converter-card">
          <div className="card-inner">
            <div className="field-group">
              <label className="field-label">Amount</label>
              <div className="input-row">
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="amount-input"
                  placeholder="Enter amount"
                  min="0"
                />
              </div>
            </div>

            <div className="currency-row">
              <div className="currency-select-wrap">
                <label className="field-label">From</label>
                <select value={from} onChange={e => { setFrom(e.target.value); setResult(null) }} className="currency-select">
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
                  ))}
                </select>
              </div>

              <button className={`swap-btn ${flipped ? 'spin' : ''}`} onClick={swap} title="Swap">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/>
                </svg>
              </button>

              <div className="currency-select-wrap">
                <label className="field-label">To</label>
                <select value={to} onChange={e => { setTo(e.target.value); setResult(null) }} className="currency-select">
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && <div className="error-msg">{error}</div>}

            <button className="convert-btn" onClick={convert} disabled={loading}>
              {loading ? <span className="spinner"></span> : null}
              {loading ? 'Converting...' : 'Convert Now'}
            </button>
          </div>

          {result && (
            <div className="result-panel">
              <div className="result-from">{Number(amount).toLocaleString()} {from}</div>
              <div className="result-equals">=</div>
              <div className="result-value">
                {Number(result).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                <span className="result-currency"> {to}</span>
              </div>
              <div className="result-rate">1 {from} = {rate} {to}</div>
            </div>
          )}
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="history-section">
            <h3 className="section-title">Recent Conversions</h3>
            <div className="history-list">
              {history.map((h, i) => (
                <div key={i} className="history-item">
                  <div className="h-pair">{h.from} → {h.to}</div>
                  <div className="h-amounts">
                    <span>{h.amount} {h.from}</span>
                    <span className="h-arrow">→</span>
                    <span className="h-result">{Number(h.result).toFixed(2)} {h.to}</span>
                  </div>
                  <div className="h-time">{h.time}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="stats-row">
          {[
            { val: '150+', label: 'Currencies' },
            { val: 'Live', label: 'Exchange Rates' },
            { val: '0%', label: 'Commission' },
            { val: '24/7', label: 'Available' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div className="stat-val">{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
