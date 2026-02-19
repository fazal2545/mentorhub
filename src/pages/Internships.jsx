import React, { useMemo, useState, useContext } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import "../styles/internships.css";
import api from '../api/api';
import { AuthContext } from '../context/AuthContext';

const Internships = () => {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [savedJobs, setSavedJobs] = useState(new Set());

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeLink, setResumeLink] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [applying, setApplying] = useState(false);

  // Fetch internships from backend
  React.useEffect(() => {
    const fetchInternships = async () => {
      try {
        const res = await api.get('/internships');
        if (res.data && res.data.internships) {
          // Map _id to id for compatibility or just use _id
          const mappedJobs = res.data.internships.map(job => ({
            ...job,
            id: job._id, // Ensure id is available
            postedDate: new Date(job.createdAt) // Ensure date is object
          }));
          setJobs(mappedJobs);
        }
      } catch (err) {
        console.error("Failed to fetch internships:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInternships();
  }, []);

  const filteredJobs = useMemo(() => {
    const s = search.trim().toLowerCase();

    let filtered = jobs.filter((job) => {
      const matchesText =
        job.title.toLowerCase().includes(s) ||
        job.company.toLowerCase().includes(s) ||
        job.location.toLowerCase().includes(s) ||
        job.skills.join(" ").toLowerCase().includes(s);

      const matchesType = typeFilter === "All" || job.type === typeFilter;

      return matchesText && matchesType;
    });

    // Sort jobs
    if (sortBy === "latest") {
      filtered.sort((a, b) => b.postedDate - a.postedDate);
    } else if (sortBy === "stipend") {
      filtered.sort((a, b) => {
        const stipendA = parseInt(a.stipend.replace(/[^0-9]/g, ""));
        const stipendB = parseInt(b.stipend.replace(/[^0-9]/g, ""));
        return stipendB - stipendA;
      });
    } else if (sortBy === "applicants") {
      filtered.sort((a, b) => {
        const countA = Array.isArray(a.applicants) ? a.applicants.length : (a.applicants || 0);
        const countB = Array.isArray(b.applicants) ? b.applicants.length : (b.applicants || 0);
        return countA - countB;
      });
    }

    return filtered;
  }, [search, typeFilter, sortBy]);

  const toggleSave = (jobId) => {
    setSavedJobs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  const handleApply = (job) => {
    setSelectedJob(job);
    setCoverLetter('');
    setResumeLink('');
    setShowApplyModal(true);
  };

  const isObjectId = (id) => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id);

  const submitApplication = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    setApplying(true);

    // If job id looks like a Mongo ObjectId, call backend API
    if (isObjectId(selectedJob.id)) {
      try {
        const resp = await api.post(`/internships/${selectedJob.id}/apply`, {
          coverLetter: coverLetter || "",
          resumeLink: resumeLink || ""
        });
        // Update local jobs applicants count if available
        if (resp.data?.applicants != null) {
          setJobs((prev) => prev.map((j) => j.id === selectedJob.id ? { ...j, applicants: resp.data.applicants } : j));
        }
        alert('Application submitted successfully');
      } catch (err) {
        console.error('Apply error', err?.response?.data || err.message);
        alert(err?.response?.data?.message || 'Failed to apply');
      }
    } else {
      // Demo fallback: locally increment applicants and show success
      setJobs((prev) => prev.map((j) => j.id === selectedJob.id ? { ...j, applicants: (j.applicants || 0) + 1 } : j));
      alert('Application saved (demo mode)');
    }

    setApplying(false);
    setShowApplyModal(false);
  };

  const stats = {
    total: jobs.length,
    remote: jobs.filter((j) => j.type === "Remote").length,
    avgStipend: Math.round(
      jobs.reduce((acc, j) => acc + parseInt(j.stipend.replace(/[^0-9]/g, "")), 0) /
      jobs.length
    ),
  };

  return (
    <div className="saas-layout">
      <Sidebar />

      <div className="saas-main">
        <Topbar />

        {/* ===== Header ===== */}
        <section className="internships-header">
          <div className="internships-title">
            <h1>Internship Opportunities</h1>
            <p>
              Discover amazing internship opportunities and kickstart your career
              journey with top companies.
            </p>
          </div>

          {/* Stats Bar */}
          <div className="stats-bar">
            <div className="stat-item">
              <span className="stat-value">{stats.total}</span>
              <span className="stat-label">Total Positions</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{stats.remote}</span>
              <span className="stat-label">Remote Jobs</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">LKR {stats.avgStipend.toLocaleString()}</span>
              <span className="stat-label">Avg. Stipend</span>
            </div>
          </div>

          {/* ===== Filters ===== */}
          <div className="internships-filters">
            <div className="search-wrapper">
              <svg
                className="search-icon"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                <path
                  d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM19 19l-4.35-4.35"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                className="search-input"
                type="text"
                placeholder="Search by role, company, location, or skills..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="clear-search"
                  onClick={() => setSearch("")}
                  type="button"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="filter-group">
              <select
                className="filter-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>

              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="latest">Latest First</option>
                <option value="stipend">Highest Stipend</option>
                <option value="applicants">Least Competitive</option>
              </select>
            </div>
          </div>

          {/* Results Info */}
          {search && (
            <div className="results-info">
              <p>
                Found <strong>{filteredJobs.length}</strong> internship
                {filteredJobs.length !== 1 ? "s" : ""} matching "{search}"
              </p>
            </div>
          )}
        </section>

        {/* ===== Job List ===== */}
        <section className="jobs-list">
          {filteredJobs.length === 0 ? (
            <div className="empty-state">
              <svg
                width="80"
                height="80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" strokeWidth="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" strokeWidth="2" />
              </svg>
              <h3>No internships found</h3>
              <p>Try adjusting your filters or search keywords to find more opportunities.</p>
              <button
                className="reset-btn"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <article
                key={job.id}
                className="job-card"
                style={{ "--accent": job.color }}
              >
                {/* Company Logo */}
                <div className="job-header">
                  <img
                    src={job.logo}
                    alt={job.company}
                    className="company-logo"
                  />
                  <div className="job-header-info">
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-company">{job.company}</p>
                  </div>
                  <button
                    className={`save-btn-icon ${savedJobs.has(job.id) ? "saved" : ""}`}
                    onClick={() => toggleSave(job.id)}
                    type="button"
                    aria-label="Save job"
                  >
                    {savedJobs.has(job.id) ? "♥" : "♡"}
                  </button>
                </div>

                {/* Job Description */}
                <p className="job-description">{job.description}</p>

                {/* Job Meta */}
                <div className="job-meta-grid">
                  <div className="meta-item">
                    <span className="meta-icon">📍</span>
                    <span className="meta-text">{job.location}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">💰</span>
                    <span className="meta-text">{job.stipend}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">⏱️</span>
                    <span className="meta-text">{job.duration}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-icon">🕒</span>
                    <span className="meta-text">{job.posted}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="job-skills">
                  {job.skills.map((skill, idx) => (
                    <span className="skill-chip" key={idx}>
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Footer */}
                <div className="job-footer">
                  <div className="job-stats">
                    <span className={`type-badge ${job.type.toLowerCase()}`}>
                      {job.type}
                    </span>
                    <span className="applicant-count">
                      {Array.isArray(job.applicants) ? job.applicants.length : (job.applicants || 0)} applicants · {job.openings} opening
                      {job.openings !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <button
                    className="apply-btn"
                    onClick={() => handleApply(job)}
                    type="button"
                  >
                    Apply Now →
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
        {/* Apply Modal */}
        {showApplyModal && selectedJob && (
          <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
            <div className="modal-panel modern" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>×</button>
              <div className="modal-body apply-modal modern-grid">
                <aside className="apply-left">
                  <div className="job-card-compact">
                    <img src={selectedJob.logo} alt={selectedJob.company} className="company-logo-compact" />
                    <div className="job-summary">
                      <h3>{selectedJob.title}</h3>
                      <p className="company">{selectedJob.company}</p>
                      <div className="meta">
                        <span className="stipend">{selectedJob.stipend}</span>
                        <span className="dot">·</span>
                        <span className="duration">{selectedJob.duration}</span>
                      </div>
                      <p className="short-desc">{selectedJob.description}</p>
                      <div className="skill-list">
                        {selectedJob.skills.map((s, i) => (
                          <span key={i} className="skill-tag">{s}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </aside>

                <section className="apply-right">
                  <h2>Apply to {selectedJob.title}</h2>
                  <p className="modal-company">{selectedJob.company} · {selectedJob.location}</p>

                  <form onSubmit={submitApplication} className="apply-form">
                    <div className="row">
                      <div className="form-group">
                        <label>Your Name</label>
                        <input type="text" value={user?.name || ''} readOnly />
                      </div>
                      <div className="form-group">
                        <label>Your Email</label>
                        <input type="email" value={user?.email || ''} readOnly />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Resume Link (optional)</label>
                      <input type="url" placeholder="https://drive.google.com/..." value={resumeLink} onChange={(e) => setResumeLink(e.target.value)} />
                    </div>

                    <div className="form-group file-upload">
                      <label>Or upload resume (PDF)</label>
                      <input type="file" accept="application/pdf" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
                      {resumeFile && <div className="file-meta">Selected: {resumeFile.name}</div>}
                    </div>

                    <div className="form-group">
                      <label>Cover Letter</label>
                      <textarea placeholder="Introduce yourself and why you're a fit..." value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={6} />
                    </div>

                    <div className="form-group small">
                      <label>Optional Questions</label>
                      <input type="text" placeholder="Portfolio URL or GitHub" />
                    </div>

                    <div className="modal-actions modern-actions">
                      <button type="button" className="btn btn-secondary" onClick={() => setShowApplyModal(false)}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={applying}>{applying ? 'Applying...' : 'Submit Application'}</button>
                    </div>
                  </form>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Internships;