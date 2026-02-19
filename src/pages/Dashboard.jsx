import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import "../styles/dashboard.css";
import { AuthContext } from "../context/AuthContext";
import API from "../api/api";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import KpiCard from "../components/KpiCard";
import ActivityCard from "../components/ActivityCard";
import ActivityChart from "../components/ActivityChart";
import RoleDistributionChart from "../components/RoleDistributionChart";
import "../styles/charts.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchDashboardData();

    // Setup Socket for real-time tracking
    const socket = io("http://localhost:5000", {
      auth: { token: localStorage.getItem("token") }
    });

    socket.on("user_login", (data) => {
      const newActivity = {
        _id: Date.now(),
        type: "login",
        user: data.name,
        description: `Logged in as ${data.role}`,
        timestamp: data.time || new Date().toISOString()
      };
      setActivities(prev => [newActivity, ...prev].slice(0, 10));
    });

    socket.on("user_registered", (data) => {
      const newActivity = {
        _id: Date.now(),
        type: "registration",
        user: data.name,
        description: `New ${data.role} joined the platform!`,
        timestamp: data.time || new Date().toISOString()
      };
      setActivities(prev => [newActivity, ...prev].slice(0, 10));
    });

    return () => socket.disconnect();
  }, [user, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch dashboard statistics
      const statsResponse = await API.get("/dashboard/stats");
      setStats((statsResponse.data && statsResponse.data.stats) || getDefaultStats());

      // Fetch recent activities
      const activitiesResponse = await API.get("/dashboard/activities");
      if (activitiesResponse.data?.activities) {
        setActivities(activitiesResponse.data.activities);
      }

      // Fetch chart data
      const chartRes = await API.get("/dashboard/chart-data");
      if (chartRes.data) {
        setChartData(chartRes.data);
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
      // Set default stats if API fails
      setStats(getDefaultStats());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultStats = () => ({
    totalMentors: 0,
    activeStudents: 0,
    internshipJobs: 0,
    newMessages: 0,
    mentorEngagement: 0,
    activeApplications: 0,
    avgResponseTime: "--",
  });

  if (loading) {
    return (
      <div className="saas-layout">
        <Sidebar />
        <div className="saas-main">
          <Topbar />
          <div className="dashboard-loading">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const dashboardStats = stats || getDefaultStats();

  return (
    <div className="saas-layout">
      <Sidebar />

      <div className="saas-main">
        <Topbar />

        {error && (
          <div className="alert alert-warning">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </div>
        )}

        {/* ===== Dashboard Intro ===== */}
        <section className="dashboard-intro">
          <div className="intro-content">
            <div className="intro-badge">Live Dashboard</div>
            <h1 className="intro-title">Welcome back 👋 {user?.name?.split(" ")[0]}</h1>
            <p className="intro-description">
              Here's a quick overview of platform activity, mentorship engagement,
              and internship opportunities.
            </p>
          </div>
          <div className="intro-stats">
            <div className="stat-pill">
              <span className="stat-indicator active"></span>
              <span>Active now</span>
            </div>
            <div className="stat-pill">
              <span className="stat-indicator"></span>
              <span>Last updated: just now</span>
            </div>
          </div>
        </section>

        {/* ===== KPI SECTION ===== */}
        <section className="kpi-grid">
          <KpiCard
            title="Total Mentors"
            value={dashboardStats.totalMentors || "24"}
            trend="+12%"
            icon="🎓"
            color="#38bdf8"
            subtitle="Active this week"
          />
          <KpiCard
            title="Active Students"
            value={dashboardStats.activeStudents || "120"}
            trend="+8%"
            icon="👥"
            color="#4ade80"
            subtitle="Enrolled learners"
          />
          <KpiCard
            title="Internship Jobs"
            value={dashboardStats.internshipJobs || "18"}
            trend="+5%"
            icon="💼"
            color="#a78bfa"
            subtitle="Open positions"
          />
          <KpiCard
            title="New Messages"
            value={dashboardStats.newMessages || "342"}
            trend="+21%"
            icon="💬"
            color="#fb923c"
            subtitle="Unread conversations"
          />
        </section>

        {/* ===== ANALYTICS SECTION (Simplified) ===== */}
        <section className="analytics-grid single-chart">
          <div className="section-card modern-analytics">
            <div className="section-header">
              <div className="header-info">
                <h3>Mentor vs Student</h3>
                <p>User role distribution across the platform</p>
              </div>
            </div>
            <RoleDistributionChart data={chartData?.roleDistribution} />
          </div>
        </section>

        {/* ===== LIVE TRACKING CHART (Phase 1) ===== */}
        <section className="analytics-section">
          <div className="section-card modern-analytics">
            <div className="section-header">
              <div className="header-info">
                <h3>Live Platform API Tracking</h3>
                <p>Real-time visual tracking of registrations and logins</p>
              </div>
              <div className="chart-legend">
                <div className="legend-item"><span className="dot reg"></span> Registrations</div>
                <div className="legend-item"><span className="dot log"></span> Logins</div>
              </div>
            </div>
            <ActivityChart activities={activities} />
          </div>
        </section>

        {/* ===== INFORMATION GRID ===== */}
        <section className="content-grid">
          {/* Recent Activity */}
          <div className="activity-section">
            <div className="section-header">
              <h3>Recent Activity</h3>
              <button className="view-all-btn" onClick={() => navigate("/dashboard/activities")}>
                View all →
              </button>
            </div>
            {activities.length > 0 ? (
              <ActivityCard activities={activities} />
            ) : (
              <ActivityCard />
            )}
          </div>

          {/* Platform Metrics */}
          <div className="info-card modern">
            <div className="info-header">
              <h3>Platform Metrics</h3>
              <span className="metric-badge">Real-time</span>
            </div>
            <div className="metrics-list">
              <div className="metric-item">
                <div className="metric-icon success">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M7 10L9 12L13 8M19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1C14.9706 1 19 5.02944 19 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="metric-content">
                  <p className="metric-label">Mentor Engagement Rate</p>
                  <p className="metric-value">{dashboardStats.mentorEngagement || 85}%</p>
                </div>
              </div>

              <div className="metric-item">
                <div className="metric-icon info">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M9 5H11V7H9V5ZM9 9H11V15H9V9ZM10 1C5.03 1 1 5.03 1 10C1 14.97 5.03 19 10 19C14.97 19 19 14.97 19 10C19 5.03 14.97 1 10 1Z" fill="currentColor" />
                  </svg>
                </div>
                <div className="metric-content">
                  <p className="metric-label">Active Applications</p>
                  <p className="metric-value">{dashboardStats.activeApplications || 42}</p>
                </div>
              </div>

              <div className="metric-item">
                <div className="metric-icon warning">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z" stroke="currentColor" strokeWidth="2" />
                    <path d="M10 6V10M10 14H10.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <div className="metric-content">
                  <p className="metric-label">Avg Response Time</p>
                  <p className="metric-value">{dashboardStats.avgResponseTime || "2 hours"}</p>
                </div>
              </div>

              <div className="metric-item">
                <div className="metric-icon primary">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7Z" stroke="currentColor" strokeWidth="2" />
                    <path d="M3 17C3 13.6863 5.68629 11 9 11C12.3137 11 15 13.6863 15 17V19H3V17Z" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </div>
                <div className="metric-content">
                  <p className="metric-label">Total Users Online</p>
                  <p className="metric-value">{dashboardStats.activeStudents || 120}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Notifications & Quick Actions ===== */}
        <section className="bottom-grid">
          <div className="notification-card modern">
            <div className="notification-header">
              <h3>Latest Updates</h3>
              <span className="notification-count">3 new</span>
            </div>
            <div className="notification-list">
              <div className="notification-item new">
                <div className="notification-dot" style={{ background: 'var(--primary)' }}></div>
                <div className="notification-icon" style={{ background: 'var(--primary-light)', borderRadius: '50%', padding: '6px' }}>
                  <span role="img" aria-label="Internship">💼</span>
                </div>
                <div className="notification-content">
                  <p className="notification-title">New internship posted</p>
                  <p className="notification-meta">TechCorp • 5 minutes ago</p>
                </div>
              </div>
              <div className="notification-item new">
                <div className="notification-dot" style={{ background: 'var(--success)' }}></div>
                <div className="notification-icon" style={{ background: 'var(--success)', borderRadius: '50%', padding: '6px' }}>
                  <span role="img" aria-label="Mentor">🎓</span>
                </div>
                <div className="notification-content">
                  <p className="notification-title">Mentors accepted sessions</p>
                  <p className="notification-meta">3 new acceptances • 12 minutes ago</p>
                </div>
              </div>
              <div className="notification-item">
                <div className="notification-dot" style={{ background: 'var(--warning)' }}></div>
                <div className="notification-icon" style={{ background: 'var(--warning)', borderRadius: '50%', padding: '6px' }}>
                  <span role="img" aria-label="Settings">⚙️</span>
                </div>
                <div className="notification-content">
                  <p className="notification-title">System maintenance scheduled</p>
                  <p className="notification-meta">Sunday 2:00 AM - 4:00 AM</p>
                </div>
              </div>
            </div>
          </div>

          <div className="quick-actions-card">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button
                className="action-btn primary"
                onClick={() => navigate("/mentorship")}
                style={{ background: 'var(--gradient-primary)', color: '#fff', fontWeight: 600 }}
              >
                <span style={{ marginRight: 8 }}>➕</span> Add Mentor
              </button>
              <button
                className="action-btn secondary"
                onClick={() => navigate("/internships")}
                style={{ background: 'var(--gradient-secondary)', color: '#fff', fontWeight: 600 }}
              >
                <span style={{ marginRight: 8 }}>💼</span> Post Job
              </button>
              <button
                className="action-btn secondary"
                onClick={() => navigate("/chat")}
                style={{ background: 'var(--gradient-accent)', color: '#fff', fontWeight: 600 }}
              >
                <span style={{ marginRight: 8 }}>💬</span> Messages
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;