import {useEffect, useMemo, useState} from "react";

import {
  BriefcaseBusiness,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  CalendarDays,
  Trash2,
  Eye,
  LoaderCircle,
  Globe,
  AlertTriangle,
} from "lucide-react";

import {
  getAllAdminJobs,
  approveAdminJob,
  rejectAdminJob,
  publishAdminJob,
  closeAdminJob,
  deleteAdminJob,
} from "../../services/api";

import "./Jobs.css";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [approvalFilter, setApprovalFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState(null);

  const [confirmation, setConfirmation] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Fetch all jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllAdminJobs();
      setJobs(response.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Refresh jobs
  const refreshJobs = async () => {
    try {
      setError("");

      const response = await getAllAdminJobs();
      setJobs(response.jobs || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to refresh jobs.");
    }
  };

  // Open confirmation modal
  const openConfirmation = (type, job) => {
    setConfirmation({
      type,
      jobId: job._id,
      jobTitle: job.title,
    });

    setRejectionReason("");
    setError("");
  };

  // Close confirmation modal
  const closeConfirmation = () => {
    if (actionLoading) return;

    setConfirmation(null);
    setRejectionReason("");
  };

  // Confirm selected action
  const handleConfirmAction = async () => {
    if (!confirmation || actionLoading) return;

    const {type, jobId} = confirmation;

    if (type === "reject" && !rejectionReason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }

    try {
      setActionLoading(jobId);
      setError("");

      switch (type) {
        case "approve":
          await approveAdminJob(jobId);
          break;

        case "reject":
          await rejectAdminJob(jobId, rejectionReason.trim());
          break;

        case "publish":
          await publishAdminJob(jobId);
          break;

        case "close":
          await closeAdminJob(jobId);
          break;

        case "delete":
          await deleteAdminJob(jobId);

          setJobs((previous) => previous.filter((job) => job._id !== jobId));

          setSelectedJob((previous) =>
            previous?._id === jobId ? null : previous,
          );
          break;

        default:
          return;
      }

      setConfirmation(null);
      setRejectionReason("");

      if (type !== "delete") {
        await refreshJobs();
      }
    } catch (err) {
      setError(err.response?.data?.message || `Unable to ${type} this job.`);
    } finally {
      setActionLoading("");
    }
  };

  // Statistics
  const pendingCount = jobs.filter(
    (job) => job.source === "Company" && job.approvalStatus === "pending",
  ).length;

  const publishedCount = jobs.filter(
    (job) => job.status === "Published",
  ).length;

  const closedCount = jobs.filter((job) => job.status === "Closed").length;

  // Search and filters
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const search = searchTerm.toLowerCase();

      const searchMatches =
        job.title?.toLowerCase().includes(search) ||
        job.company?.toLowerCase().includes(search) ||
        job.industry?.toLowerCase().includes(search);

      const statusMatches =
        statusFilter === "all" || job.status === statusFilter;

      const approvalMatches =
        approvalFilter === "all" || job.approvalStatus === approvalFilter;

      return searchMatches && statusMatches && approvalMatches;
    });
  }, [jobs, searchTerm, statusFilter, approvalFilter]);

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Salary formatting
  const formatSalary = (salary) => {
    if (!salary) return "Not specified";

    const currency = salary.currency || "INR";
    const min = Number(salary.min || 0);
    const max = Number(salary.max || 0);

    if (!min && !max) return "Not specified";

    return `${currency} ${min.toLocaleString("en-IN")} - ${max.toLocaleString("en-IN")} / ${salary.period || "Monthly"}`;
  };

  const getStatusClass = (status) => {
    return `job-status ${status?.toLowerCase() || "draft"}`;
  };

  const getApprovalClass = (status) => {
    return `job-approval ${status || "not_required"}`;
  };

  // Confirmation modal content
  const confirmationDetails = {
    approve: {
      title: "Approve Job?",
      description: "This company job will be marked as approved.",
      button: "Approve Job",
      icon: CheckCircle2,
    },
    reject: {
      title: "Reject Job?",
      description: "Please provide a reason for rejecting this job.",
      button: "Reject Job",
      icon: XCircle,
    },
    publish: {
      title: "Publish Job?",
      description: "This job will become visible to job seekers.",
      button: "Publish Job",
      icon: Globe,
    },
    close: {
      title: "Close Job?",
      description:
        "This job listing will no longer be available for applications.",
      button: "Close Job",
      icon: AlertTriangle,
    },
    delete: {
      title: "Delete Job?",
      description:
        "This action is permanent. The job will be deleted from the database.",
      button: "Delete Job",
      icon: Trash2,
    },
  };

  return (
    <div className="admin-jobs-page">
      {/* Header */}
      <div className="admin-jobs-header">
        <div>
          <span className="admin-jobs-eyebrow">ADMINISTRATION</span>
          <h1>Jobs Management</h1>
          <p>Monitor job listings and manage company submissions.</p>
        </div>

        <button
          className="admin-jobs-refresh"
          onClick={refreshJobs}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="admin-jobs-stats">
        <div className="admin-job-stat">
          <div className="admin-job-stat-icon blue">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <span>Total Jobs</span>
            <h2>{loading ? "—" : jobs.length}</h2>
          </div>
        </div>

        <div className="admin-job-stat">
          <div className="admin-job-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Approval</span>
            <h2>{loading ? "—" : pendingCount}</h2>
          </div>
        </div>

        <div className="admin-job-stat">
          <div className="admin-job-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Published</span>
            <h2>{loading ? "—" : publishedCount}</h2>
          </div>
        </div>

        <div className="admin-job-stat">
          <div className="admin-job-stat-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Closed</span>
            <h2>{loading ? "—" : closedCount}</h2>
          </div>
        </div>
      </div>

      {/* Jobs Section */}
      <section className="admin-jobs-section">
        <div className="admin-jobs-section-header">
          <div>
            <h2>All Job Listings</h2>
            <p>Search, review and manage job postings.</p>
          </div>

          <div className="admin-jobs-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search jobs or companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="admin-jobs-filters">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Job Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
          >
            <option value="all">All Approval Statuses</option>
            <option value="not_required">Not Required</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <span className="admin-jobs-result-count">
            {filteredJobs.length} jobs found
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="admin-jobs-error">
            <XCircle size={18} />
            {error}
          </div>
        )}

        {/* Loading and Jobs */}
        {loading ? (
          <div className="admin-jobs-loading">
            <LoaderCircle size={30} className="refresh-spinning" />
            <p>Loading jobs...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="admin-jobs-empty">
            <BriefcaseBusiness size={42} />
            <h3>No jobs found</h3>
            <p>No jobs match your current search or filters.</p>
          </div>
        ) : (
          <div className="admin-jobs-list">
            {filteredJobs.map((job) => (
              <article className="admin-job-card" key={job._id}>
                {/* Job Header */}
                <div className="admin-job-card-header">
                  <div className="admin-job-identity">
                    <div className="admin-job-avatar">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div>
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>
                    </div>
                  </div>

                  <div className="admin-job-badges">
                    <span className={getStatusClass(job.status)}>
                      {job.status || "Draft"}
                    </span>

                    <span className={getApprovalClass(job.approvalStatus)}>
                      {job.approvalStatus?.replace("_", " ") || "Not required"}
                    </span>
                  </div>
                </div>

                {/* Job Details */}
                <div className="admin-job-details">
                  <span>
                    <MapPin size={15} />
                    {[job.location?.city, job.location?.state]
                      .filter(Boolean)
                      .join(", ") || "Location not specified"}
                  </span>

                  <span>
                    <Globe size={15} />
                    {job.workMode || "Not specified"}
                  </span>

                  <span>
                    <CalendarDays size={15} />
                    {formatDate(job.createdAt)}
                  </span>
                </div>

                <div className="admin-job-extra">
                  <span>{job.employmentType || "Not specified"}</span>
                  <span>{job.industry || "Other"}</span>
                  <span>{formatSalary(job.salary)}</span>
                  <span>Source: {job.source || "Admin"}</span>
                </div>

                {/* Rejection Reason */}
                {job.rejectionReason && (
                  <div className="admin-job-rejection">
                    <strong>Rejection reason:</strong> {job.rejectionReason}
                  </div>
                )}

                {/* Actions */}
                <div className="admin-job-actions">
                  <button
                    className="admin-job-view-btn"
                    onClick={() => setSelectedJob(job)}
                  >
                    <Eye size={16} />
                    View
                  </button>

                  {job.source === "Company" &&
                    job.approvalStatus === "pending" && (
                      <>
                        <button
                          className="admin-job-approve-btn"
                          onClick={() => openConfirmation("approve", job)}
                          disabled={Boolean(actionLoading)}
                        >
                          <CheckCircle2 size={16} />
                          Approve
                        </button>

                        <button
                          className="admin-job-reject-btn"
                          onClick={() => openConfirmation("reject", job)}
                          disabled={Boolean(actionLoading)}
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </>
                    )}

                  {job.status !== "Published" &&
                    (job.source !== "Company" ||
                      job.approvalStatus === "approved") && (
                      <button
                        className="admin-job-publish-btn"
                        onClick={() => openConfirmation("publish", job)}
                        disabled={Boolean(actionLoading)}
                      >
                        Publish
                      </button>
                    )}

                  {job.status === "Published" && (
                    <button
                      className="admin-job-close-btn"
                      onClick={() => openConfirmation("close", job)}
                      disabled={Boolean(actionLoading)}
                    >
                      Close
                    </button>
                  )}

                  <button
                    className="admin-job-delete-btn"
                    onClick={() => openConfirmation("delete", job)}
                    disabled={Boolean(actionLoading)}
                    title="Delete job"
                  >
                    <Trash2 size={16} />
                  </button>

                  {actionLoading === job._id && (
                    <span className="admin-job-processing">Processing...</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Custom Confirmation Modal */}
      {confirmation && (
        <div className="admin-job-confirm-overlay" onClick={closeConfirmation}>
          <div
            className="admin-job-confirm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const details = confirmationDetails[confirmation.type];
              const Icon = details.icon;

              return (
                <>
                  <div
                    className={`admin-job-confirm-icon ${confirmation.type}`}
                  >
                    <Icon size={25} />
                  </div>

                  <h2>{details.title}</h2>
                  <p>{details.description}</p>

                  <div className="admin-job-confirm-title">
                    {confirmation.jobTitle}
                  </div>

                  {confirmation.type === "reject" && (
                    <div className="admin-job-rejection-field">
                      <label htmlFor="rejectionReason">Rejection Reason</label>

                      <textarea
                        id="rejectionReason"
                        className="admin-job-rejection-input"
                        placeholder="Explain why this job is being rejected..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        rows={4}
                        maxLength={500}
                      />

                      <span>{rejectionReason.length}/500 characters</span>
                    </div>
                  )}

                  <div className="admin-job-confirm-actions">
                    <button
                      type="button"
                      className="admin-job-confirm-cancel"
                      onClick={closeConfirmation}
                      disabled={Boolean(actionLoading)}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className={`admin-job-confirm-submit ${confirmation.type}`}
                      onClick={handleConfirmAction}
                      disabled={
                        Boolean(actionLoading) ||
                        (confirmation.type === "reject" &&
                          !rejectionReason.trim())
                      }
                    >
                      {actionLoading ? (
                        <>
                          <LoaderCircle
                            size={16}
                            className="refresh-spinning"
                          />
                          Processing...
                        </>
                      ) : (
                        details.button
                      )}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="admin-job-modal-overlay"
          onClick={() => setSelectedJob(null)}
        >
          <div className="admin-job-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-job-modal-header">
              <div>
                <h2>{selectedJob.title}</h2>
                <p>{selectedJob.company}</p>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                aria-label="Close job details"
              >
                <XCircle size={22} />
              </button>
            </div>

            <div className="admin-job-modal-body">
              <div>
                <strong>Description</strong>
                <p>{selectedJob.description || "Not available"}</p>
              </div>

              <div>
                <strong>Responsibilities</strong>
                {selectedJob.responsibilities?.length ? (
                  <ul>
                    {selectedJob.responsibilities.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Not available</p>
                )}
              </div>

              <div>
                <strong>Requirements</strong>
                {selectedJob.requirements?.length ? (
                  <ul>
                    {selectedJob.requirements.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Not available</p>
                )}
              </div>

              <div>
                <strong>Required Skills</strong>
                <div className="admin-job-skills">
                  {selectedJob.skills?.length ? (
                    selectedJob.skills.map((skill, index) => (
                      <span key={index}>{skill}</span>
                    ))
                  ) : (
                    <p>Not specified</p>
                  )}
                </div>
              </div>

              <div>
                <strong>Application Deadline</strong>
                <p>{formatDate(selectedJob.applicationDeadline)}</p>
              </div>

              <div>
                <strong>Application URL</strong>
                {selectedJob.applicationUrl ? (
                  <a
                    href={selectedJob.applicationUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open application link
                  </a>
                ) : (
                  <p>Not available</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
