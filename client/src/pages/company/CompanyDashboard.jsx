import {useCallback, useEffect, useMemo, useState} from "react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  XCircle,
  Plus,
  RefreshCw,
  Search,
  Building2,
  MapPin,
  CalendarDays,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import {Link} from "react-router-dom";

import {useAuth} from "../../context/AuthContext";
import {getMyCompanyJobs} from "../../services/api";

import "./CompanyDashboard.css";

const CompanyDashboard = () => {
  const {user} = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyCompanyJobs();

      setJobs(response.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your company jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Job statistics
  const statistics = useMemo(() => {
    return {
      total: jobs.length,
      pending: jobs.filter(
        (job) => job.approvalStatus === "pending"
      ).length,
      approved: jobs.filter(
        (job) => job.approvalStatus === "approved"
      ).length,
      rejected: jobs.filter(
        (job) => job.approvalStatus === "rejected"
      ).length,
    };
  }, [jobs]);

  // Search and filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch = job.title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        job.approvalStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, searchTerm, statusFilter]);

  const getStatusClass = (status) => {
    switch (status) {
      case "approved":
        return "approved";

      case "rejected":
        return "rejected";

      default:
        return "pending";
    }
  };

  const companyName =
    user?.profile?.companyName ||
    user?.companyName ||
    "Your Company";

  return (
    <div className="company-dashboard">

      {/* Dashboard Header */}
      <div className="company-dashboard-header">
        <div>
          <span className="company-dashboard-eyebrow">
            COMPANY WORKSPACE
          </span>

          <h1>Company Dashboard</h1>

          <p>
            Welcome back, {companyName}. Manage your job postings
            and track recruitment activity.
          </p>
        </div>

        <Link
          to="/company/jobs/new"
          className="company-primary-button"
        >
          <Plus size={18} />
          Post a Job
        </Link>
      </div>

      {/* Statistics */}
      <div className="company-stats-grid">

        <div className="company-stat-card">
          <div className="company-stat-top">
            <div className="company-stat-icon blue">
              <BriefcaseBusiness size={21} />
            </div>
            <span>Total Jobs</span>
          </div>

          <h2>{loading ? "—" : statistics.total}</h2>
          <p>All your job postings</p>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-top">
            <div className="company-stat-icon orange">
              <Clock3 size={21} />
            </div>
            <span>Pending</span>
          </div>

          <h2>{loading ? "—" : statistics.pending}</h2>
          <p>Waiting for admin approval</p>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-top">
            <div className="company-stat-icon green">
              <CheckCircle2 size={21} />
            </div>
            <span>Approved</span>
          </div>

          <h2>{loading ? "—" : statistics.approved}</h2>
          <p>Approved job postings</p>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-top">
            <div className="company-stat-icon red">
              <XCircle size={21} />
            </div>
            <span>Rejected</span>
          </div>

          <h2>{loading ? "—" : statistics.rejected}</h2>
          <p>Require your attention</p>
        </div>

      </div>

      {/* Jobs Section */}
      <section className="company-jobs-section">

        <div className="company-section-heading">
          <div>
            <h2>Recent Job Postings</h2>
            <p>Monitor and manage your recruitment listings.</p>
          </div>

          <button
            className="company-refresh-button"
            onClick={fetchJobs}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="company-jobs-toolbar">

          <div className="company-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search job title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="company-status-filter"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="company-dashboard-message">
            <RefreshCw size={22} className="company-spin" />
            <p>Loading your job postings...</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="company-dashboard-error">
            <AlertCircle size={20} />
            <p>{error}</p>

            <button onClick={fetchJobs} type="button">
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && jobs.length === 0 && (
          <div className="company-dashboard-empty">
            <div className="company-empty-icon">
              <Building2 size={30} />
            </div>

            <h3>No job postings yet</h3>

            <p>
              Create your first job posting to start building
              your recruitment pipeline.
            </p>

            <Link
              to="/company/jobs/new"
              className="company-primary-button"
            >
              <Plus size={18} />
              Create Your First Job
            </Link>
          </div>
        )}

        {/* No search results */}
        {!loading && !error && jobs.length > 0 &&
          filteredJobs.length === 0 && (
            <div className="company-dashboard-message">
              <Search size={24} />
              <p>No jobs match your search or selected filter.</p>
            </div>
          )}

        {/* Job List */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="company-jobs-list">

            {filteredJobs.slice(0, 5).map((job) => (
              <div className="company-job-card" key={job._id}>

                <div className="company-job-main">
                  <div className="company-job-icon">
                    <BriefcaseBusiness size={21} />
                  </div>

                  <div className="company-job-info">
                    <h3>{job.title}</h3>

                    <div className="company-job-meta">
                      <span>
                        <MapPin size={14} />
                        {job.location?.city || "Location not specified"}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {job.createdAt
                          ? new Date(job.createdAt).toLocaleDateString()
                          : "Date unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="company-job-actions">
                  <span
                    className={`company-job-status ${getStatusClass(
                      job.approvalStatus
                    )}`}
                  >
                    {job.approvalStatus || "pending"}
                  </span>

                  <Link
                    to={`/company/jobs/${job._id}`}
                    className="company-job-view-link"
                    aria-label={`View ${job.title}`}
                  >
                    <ArrowUpRight size={18} />
                  </Link>
                </div>

                {job.approvalStatus === "rejected" &&
                  job.rejectionReason && (
                    <div className="company-job-rejection">
                      <AlertCircle size={15} />
                      {job.rejectionReason}
                    </div>
                  )}

              </div>
            ))}

            {filteredJobs.length > 5 && (
              <p className="company-more-jobs">
                Showing 5 of {filteredJobs.length} matching jobs.
              </p>
            )}

          </div>
        )}

      </section>

    </div>
  );
};

export default CompanyDashboard;
