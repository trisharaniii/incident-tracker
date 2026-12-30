import { useCallback, useEffect, useState } from 'react'

const API_BASE = 'http://localhost:5000/api/incidents'
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const STATUSES = ['OPEN', 'INVESTIGATING', 'RESOLVED']

const INITIAL_FORM = {
  title: '',
  serviceName: '',
  severity: 'MEDIUM',
  summary: '',
}

const getErrorMessage = async (response) => {
  try {
    const data = await response.json()
    return data.message || `Request failed (${response.status})`
  } catch {
    return `Request failed (${response.status})`
  }
}

function App() {
  const [incidents, setIncidents] = useState([])
  const [allIncidents, setAllIncidents] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadIncidents = useCallback(async (status = '', severity = '') => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams()
      if (status) params.set('status', status)
      if (severity) params.set('severity', severity)

      const url = params.size
        ? `${API_BASE}?${params.toString()}`
        : API_BASE
      const response = await fetch(url)
      if (response.status === 304) return
      if (response.status !== 200) {
        throw new Error(await getErrorMessage(response))
      }

      setIncidents(await response.json())
    } catch (err) {
      setError(err.message || 'Unable to load incidents')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadAllIncidents = useCallback(async () => {
    try {
      const response = await fetch(API_BASE)
      if (response.status === 304) return
      if (response.status !== 200) {
        throw new Error(await getErrorMessage(response))
      }

      setAllIncidents(await response.json())
    } catch (err) {
      setError(err.message || 'Unable to load incidents')
    }
  }, [])

  useEffect(() => {
    loadIncidents()
    loadAllIncidents()
  }, [loadIncidents, loadAllIncidents])

  useEffect(() => {
    loadIncidents(statusFilter, severityFilter)
  }, [statusFilter, severityFilter, loadIncidents])

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const createIncident = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!response.ok) throw new Error(await getErrorMessage(response))

      setForm(INITIAL_FORM)
      await loadIncidents(statusFilter, severityFilter)
      await loadAllIncidents()
    } catch (err) {
      setError(err.message || 'Unable to create incident')
    } finally {
      setSubmitting(false)
    }
  }

  const updateStatus = async (id, status) => {
    setError('')

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error(await getErrorMessage(response))

      await loadIncidents(statusFilter, severityFilter)
      await loadAllIncidents()
    } catch (err) {
      setError(err.message || 'Unable to update incident')
    }
  }

  const deleteIncident = async (id) => {
    setError('')

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) throw new Error(await getErrorMessage(response))

      await loadIncidents(statusFilter, severityFilter)
      await loadAllIncidents()
    } catch (err) {
      setError(err.message || 'Unable to delete incident')
    }
  }

  const activeCount = allIncidents.filter(
    (incident) => incident.status !== 'RESOLVED',
  ).length

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Frigga Incident Tracker</h1>
          <p>DevOps incident &amp; service status dashboard</p>
        </div>
        <div className="count-badge" aria-label={`${activeCount} active, ${allIncidents.length} total`}>
          <strong>{activeCount}</strong> Active / <strong>{allIncidents.length}</strong> Total
        </div>
      </header>

      <section className="card report-card" aria-labelledby="report-heading">
        <h2 id="report-heading">Report Incident</h2>
        <form className="incident-form" onSubmit={createIncident}>
          <label>
            <span>Title</span>
            <input
              name="title"
              value={form.title}
              onChange={handleFormChange}
              placeholder="Incident title"
              required
            />
          </label>
          <label>
            <span>Service name</span>
            <input
              name="serviceName"
              value={form.serviceName}
              onChange={handleFormChange}
              placeholder="e.g. Payments API"
              required
            />
          </label>
          <label>
            <span>Severity</span>
            <select name="severity" value={form.severity} onChange={handleFormChange}>
              {SEVERITIES.map((severity) => (
                <option key={severity} value={severity}>
                  {severity}
                </option>
              ))}
            </select>
          </label>
          <label className="summary-field">
            <span>Summary</span>
            <textarea
              name="summary"
              value={form.summary}
              onChange={handleFormChange}
              placeholder="Describe the impact and current symptoms"
              rows="3"
              required
            />
          </label>
          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Incident'}
          </button>
        </form>
      </section>

      <section className="incidents-section" aria-labelledby="incidents-heading">
        <div className="section-heading">
          <h2 id="incidents-heading">Incidents</h2>
          <div className="filters">
            <label>
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Severity</span>
              <select
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
              >
                <option value="">All severities</option>
                {SEVERITIES.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error && <div className="error-state" role="alert">{error}</div>}
        {loading && <div className="state-message">Loading incidents...</div>}
        {!loading && !error && incidents.length === 0 && (
          <div className="state-message">No incidents found.</div>
        )}

        {!loading && !error && incidents.length > 0 && (
          <div className="incident-list">
            {incidents.map((incident) => (
              <article className="card incident-card" key={incident._id}>
                <div className="incident-main">
                  <div className="incident-title-row">
                    <h3>{incident.title}</h3>
                    <span className="chip service-chip">{incident.serviceName}</span>
                  </div>
                  <p className="incident-summary">{incident.summary}</p>
                </div>
                <div className="incident-actions">
                  <span className={`chip severity-chip sev-${incident.severity.toLowerCase()}`}>
                    {incident.severity}
                  </span>
                  <select
                    className="status-select"
                    value={incident.status}
                    aria-label={`Status for ${incident.title}`}
                    onChange={(event) => updateStatus(incident._id, event.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button
                    className="danger-button"
                    type="button"
                    onClick={() => deleteIncident(incident._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default App
