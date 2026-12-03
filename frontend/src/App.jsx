
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bell,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Cloud,
  Cpu,
  LayoutDashboard,
  RefreshCw,
  Server,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from "lucide-react";
import "./App.css";

const API = "";

function App() {
  const [summary, setSummary] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [summaryResponse, incidentsResponse] = await Promise.all([
        fetch(`${API}/api/dashboard/summary`),
        fetch(`${API}/api/incidents/`),
      ]);

      if (!summaryResponse.ok || !incidentsResponse.ok) {
        throw new Error("Could not load dashboard data.");
      }

      const summaryData = await summaryResponse.json();
      const incidentData = await incidentsResponse.json();

      setSummary(summaryData);
      setIncidents(incidentData.incidents || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const criticalCount = summary?.critical_incidents ?? 0;
  const openCount = summary?.open_incidents ?? 0;
  const totalCount = summary?.total_incidents ?? 0;
  const resolvedCount = incidents.filter(
    (item) => item.status === "RESOLVED"
  ).length;

  function severityClass(severity) {
    return (severity || "low").toLowerCase();
  }

  function statusClass(status) {
    return (status || "open").toLowerCase();
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Cloud size={23} /></div>
          <div>
            <h2>CloudOps<span>AI</span></h2>
            <small>INTELLIGENT OPERATIONS</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active" href="#overview">
            <LayoutDashboard size={18} /> Overview
          </a>
          <a className="nav-item" href="#incidents">
            <AlertTriangle size={18} /> Incidents
            <span className="nav-count">{openCount}</span>
          </a>
          <a className="nav-item" href="#monitoring">
            <Activity size={18} /> Monitoring
          </a>
          <a className="nav-item" href="#ai-insights">
            <BrainCircuit size={18} /> AI Insights
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="cloud-status">
            <div className="status-heading">
              <span className="live-dot" /> CLOUD CONNECTION
            </div>
            <strong>Google Cloud</strong>
            <small>asia-south1</small>
          </div>
          <div className="profile">
            <div className="avatar">CO</div>
            <div>
              <strong>Cloud Administrator</strong>
              <small>Operations Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / <b>Overview</b></div>
            <h1>Cloud Operations Overview</h1>
            <p>Monitor infrastructure health and manage AI-powered incidents.</p>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <button className="refresh-button" onClick={loadDashboard}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <XCircle size={18} /> {error}
            <button onClick={loadDashboard}>Retry</button>
          </div>
        )}

        <section className="welcome-panel">
          <div>
            <div className="eyebrow"><SparkleIcon /> CLOUD INTELLIGENCE PLATFORM</div>
            <h2>Stay ahead of infrastructure incidents.</h2>
            <p>AI-assisted incident detection, analysis and operational visibility.</p>
          </div>
          <div className="welcome-art"><BrainCircuit size={76} /></div>
        </section>

        <section className="stats-grid">
          <StatCard
            title="Total Incidents"
            value={loading ? "—" : totalCount}
            note="All recorded incidents"
            icon={<AlertTriangle />}
            color="blue"
          />
          <StatCard
            title="Open Incidents"
            value={loading ? "—" : openCount}
            note="Require attention"
            icon={<CircleDot />}
            color="orange"
          />
          <StatCard
            title="Critical Incidents"
            value={loading ? "—" : criticalCount}
            note="Highest severity"
            icon={<XCircle />}
            color="red"
          />
          <StatCard
            title="Resolved Incidents"
            value={loading ? "—" : resolvedCount}
            note="Marked as resolved"
            icon={<CheckCircle2 />}
            color="green"
          />
        </section>

        <section className="content-grid">
          <div className="panel incident-panel" id="incidents">
            <div className="panel-header">
              <div>
                <h3>Recent Incidents</h3>
                <p>Latest records from your incident database</p>
              </div>
              <span className="subtle-tag">LIVE API DATA</span>
            </div>

            {loading ? (
              <div className="empty-state">Loading incident records...</div>
            ) : incidents.length === 0 ? (
              <div className="empty-state">No incidents have been recorded yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>INCIDENT</th>
                      <th>SERVICE</th>
                      <th>SEVERITY</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidents.slice(0, 8).map((incident) => (
                      <tr key={incident.incident_id}>
                        <td>
                          <strong>{incident.incident_id}</strong>
                          <small>{incident.error_type}</small>
                        </td>
                        <td>{incident.service_name}</td>
                        <td>
                          <span className={`severity ${severityClass(incident.severity)}`}>
                            {incident.severity}
                          </span>
                        </td>
                        <td>
                          <span className={`status ${statusClass(incident.status)}`}>
                            {incident.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="right-column">
            <div className="panel health-panel" id="monitoring">
              <div className="panel-header">
                <div>
                  <h3>Platform Status</h3>
                  <p>Application connectivity</p>
                </div>
                <ShieldCheck size={22} className="health-icon" />
              </div>
              <div className="health-row">
                <span><span className="live-dot" /> Backend API</span>
                <strong className={error ? "text-red" : "text-green"}>
                  {loading ? "Checking" : error ? "Unavailable" : "Connected"}
                </strong>
              </div>
              <div className="health-row">
                <span><Cloud size={16} /> Cloud Platform</span>
                <strong>Google Cloud</strong>
              </div>
              <div className="health-row">
                <span><Server size={16} /> Deployment</span>
                <strong>Cloud Run</strong>
              </div>
              <div className="health-row">
                <span><Cpu size={16} /> Region</span>
                <strong>asia-south1</strong>
              </div>
              <div className="health-note">
                <Activity size={16} />
                <span>Connectivity is checked when dashboard data is refreshed.</span>
              </div>
            </div>

            <div className="panel ai-panel" id="ai-insights">
              <div className="ai-heading">
                <div className="ai-icon"><BrainCircuit size={22} /></div>
                <div>
                  <h3>AI Incident Intelligence</h3>
                  <p>Powered by Gemini analysis</p>
                </div>
              </div>
              <div className="ai-stat">
                <strong>{incidents.filter((item) => item.ai_analysis).length}</strong>
                <span>Incidents with AI analysis</span>
              </div>
              <p className="ai-description">
                Open an incident record to inspect its root cause, confidence,
                troubleshooting steps and prevention recommendations.
              </p>
              <div className="ai-footer">
                <TrendingUp size={16} /> AI-assisted operations
                <ChevronRight size={16} />
              </div>
            </div>
          </div>
        </section>

        <footer>
          <span>CloudOps AI · Intelligent Cloud Operations</span>
          <span>Google Cloud · asia-south1</span>
        </footer>
      </main>
    </div>
  );
}

function StatCard({ title, value, note, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function SparkleIcon() {
  return <span className="sparkle">✦</span>;
}

export default App;
