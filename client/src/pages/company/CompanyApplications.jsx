import {useEffect, useMemo, useState} from "react";

import {
  ClipboardList,
  Search,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  UserRound,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  Eye,
  X,
  Mail,
  FileText,
  CheckCircle2,
  Save,
  MessageSquare,
} from "lucide-react";

import {
  getCompanyApplications,
  updateApplicationStatus,
} from "../../services/api";

import "./CompanyApplications.css";

const CompanyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Modal states
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [feedback, setFeedback] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updateSuccess, setUpdateSuccess] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCompanyApplications();

      setApplications(response.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load applications. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const applicantName = application.applicant?.name?.toLowerCase() || "";

      const applicantEmail = application.applicant?.email?.toLowerCase() || "";

      const jobTitle = application.job?.title?.toLowerCase() || "";

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        applicantName.includes(search) ||
        applicantEmail.includes(search) ||
        jobTitle.includes(search);

      const matchesStatus =
        statusFilter === "All" || application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "pending";
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const stats = {
    total: applications.length,
    underReview: applications.filter((app) => app.status === "Under Review")
      .length,
    shortlisted: applications.filter((app) => app.status === "Shortlisted")
      .length,
    selected: applications.filter((app) => app.status === "Selected").length,
  };

  // Open application details
  const openApplicationDetails = (application) => {
    setSelectedApplication(application);
    setNewStatus(
      application.status === "Applied" ? "Under Review" : application.status,
    );
    setFeedback(application.feedback || "");
    setUpdateError("");
    setUpdateSuccess("");
  };

  // Close modal
  const closeApplicationModal = () => {
    if (updating) return;

    setSelectedApplication(null);
    setNewStatus("");
    setFeedback("");
    setUpdateError("");
    setUpdateSuccess("");
  };

  // Update application status
  const handleUpdateApplication = async (e) => {
    e.preventDefault();

    if (!selectedApplication) return;

    if (selectedApplication.status === "Withdrawn") {
      setUpdateError("Withdrawn applications cannot be updated.");
      return;
    }

    try {
      setUpdating(true);
      setUpdateError("");
      setUpdateSuccess("");

      const response = await updateApplicationStatus(selectedApplication._id, {
        status: newStatus,
        feedback: feedback.trim(),
      });

      // Update application in the list without reloading the page
      const updatedApplication = {
        ...selectedApplication,
        status: response.application?.status || newStatus,
        feedback: response.application?.feedback ?? feedback.trim(),
      };

      setApplications((previousApplications) =>
        previousApplications.map((application) =>
          application._id === selectedApplication._id
            ? updatedApplication
            : application,
        ),
      );

      setSelectedApplication(updatedApplication);
      setUpdateSuccess(response.message || "Application updated successfully.");
    } catch (err) {
      setUpdateError(
        err.response?.data?.message ||
          "Failed to update application. Please try again.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const resumeName =
    selectedApplication?.resume?.originalName ||
    selectedApplication?.resumeSnapshot?.originalName ||
    "Resume not available";

  const resumeSkills = selectedApplication?.resume?.skills?.length
    ? selectedApplication.resume.skills
    : selectedApplication?.resumeSnapshot?.skills || [];

  return (
    <div className="company-applications-page">
      {/* Page Header */}
      <div className="company-applications-header">
        <div>
          <span className="company-applications-eyebrow">
            RECRUITMENT MANAGEMENT
          </span>

          <h1>Applications</h1>

          <p>
            Review candidates and manage applications received for your jobs.
          </p>
        </div>

        <button
          className="company-applications-refresh"
          onClick={fetchApplications}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="company-application-stats">
        <div className="company-application-stat">
          <div className="company-application-stat-icon total">
            <ClipboardList size={21} />
          </div>

          <div>
            <span>Total Applications</span>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="company-application-stat">
          <div className="company-application-stat-icon review">
            <Eye size={21} />
          </div>

          <div>
            <span>Under Review</span>
            <h2>{stats.underReview}</h2>
          </div>
        </div>

        <div className="company-application-stat">
          <div className="company-application-stat-icon shortlisted">
            <UserRound size={21} />
          </div>

          <div>
            <span>Shortlisted</span>
            <h2>{stats.shortlisted}</h2>
          </div>
        </div>

        <div className="company-application-stat">
          <div className="company-application-stat-icon selected">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <span>Selected</span>
            <h2>{stats.selected}</h2>
          </div>
        </div>
      </div>

      {/* Applications Content */}
      <div className="company-applications-content">
        <div className="company-applications-toolbar">
          <div className="company-applications-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by candidate or job title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Under Review">Under Review</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Interview">Interview</option>
            <option value="Selected">Selected</option>
            <option value="Rejected">Rejected</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>
        </div>

        {loading ? (
          <div className="company-applications-state">
            <LoaderCircle className="loading-spinner" size={32} />
            <p>Loading applications...</p>
          </div>
        ) : error ? (
          <div className="company-applications-state error">
            <AlertCircle size={32} />
            <p>{error}</p>

            <button onClick={fetchApplications} type="button">
              Try Again
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="company-applications-state">
            <ClipboardList size={42} />

            <h3>No Applications Found</h3>

            <p>
              {applications.length === 0
                ? "Applications submitted for your published jobs will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="company-applications-list">
            {filteredApplications.map((application) => (
              <div className="company-application-card" key={application._id}>
                <div className="company-application-card-top">
                  <div className="company-applicant-avatar">
                    {application.applicant?.name?.charAt(0).toUpperCase() ||
                      "U"}
                  </div>

                  <div className="company-applicant-info">
                    <h3>
                      {application.applicant?.name || "Unknown Applicant"}
                    </h3>

                    <p>
                      {application.applicant?.email || "No email available"}
                    </p>
                  </div>

                  <span
                    className={`company-application-status ${getStatusClass(
                      application.status,
                    )}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="company-application-job">
                  <BriefcaseBusiness size={17} />

                  <span>{application.job?.title || "Job unavailable"}</span>
                </div>

                <div className="company-application-meta">
                  <span>
                    <CalendarDays size={15} />
                    Applied{" "}
                    {formatDate(application.appliedAt || application.createdAt)}
                  </span>

                  <span>
                    <MapPin size={15} />
                    {application.job?.location?.city ||
                      "Location not specified"}
                  </span>
                </div>

                <div className="company-application-card-footer">
                  <span>
                    Resume:{" "}
                    {application.resume?.originalName ||
                      application.resumeSnapshot?.originalName ||
                      "Not available"}
                  </span>

                  <button
                    type="button"
                    className="company-view-application-btn"
                    onClick={() => openApplicationDetails(application)}
                  >
                    View Details
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* APPLICATION DETAILS MODAL */}
      {selectedApplication && (
        <div
          className="company-application-modal-overlay"
          onClick={closeApplicationModal}
        >
          <div
            className="company-application-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="company-application-modal-header">
              <div>
                <span>APPLICATION DETAILS</span>
                <h2>Candidate Information</h2>
              </div>

              <button
                type="button"
                className="company-application-modal-close"
                onClick={closeApplicationModal}
                disabled={updating}
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <div className="company-application-modal-body">
              {/* Candidate Information */}
              <section className="company-application-detail-section">
                <h3>
                  <UserRound size={18} />
                  Candidate Profile
                </h3>

                <div className="company-candidate-profile">
                  <div className="company-candidate-avatar">
                    {selectedApplication.applicant?.name
                      ?.charAt(0)
                      .toUpperCase() || "U"}
                  </div>

                  <div>
                    <h4>
                      {selectedApplication.applicant?.name ||
                        "Unknown Applicant"}
                    </h4>

                    <p>
                      <Mail size={14} />
                      {selectedApplication.applicant?.email ||
                        "Email unavailable"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Job Information */}
              <section className="company-application-detail-section">
                <h3>
                  <BriefcaseBusiness size={18} />
                  Applied Job
                </h3>

                <div className="company-application-detail-grid">
                  <div>
                    <span>Job Title</span>
                    <strong>{selectedApplication.job?.title || "N/A"}</strong>
                  </div>

                  <div>
                    <span>Location</span>
                    <strong>
                      {selectedApplication.job?.location?.city || "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Employment Type</span>
                    <strong>
                      {selectedApplication.job?.employmentType || "N/A"}
                    </strong>
                  </div>

                  <div>
                    <span>Applied Date</span>
                    <strong>
                      {formatDate(
                        selectedApplication.appliedAt ||
                          selectedApplication.createdAt,
                      )}
                    </strong>
                  </div>
                </div>
              </section>

              {/* Resume */}
              <section className="company-application-detail-section">
                <h3>
                  <FileText size={18} />
                  Resume Information
                </h3>

                <div className="company-application-resume">
                  <FileText size={20} />

                  <span>{resumeName}</span>
                </div>

                <div className="company-application-skills">
                  <h4>Extracted Skills</h4>

                  {resumeSkills.length > 0 ? (
                    <div className="company-application-skill-list">
                      {resumeSkills.map((skill, index) => (
                        <span key={`${skill}-${index}`}>{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <p>No extracted skills available.</p>
                  )}
                </div>
              </section>

              {/* Cover Letter */}
              <section className="company-application-detail-section">
                <h3>
                  <MessageSquare size={18} />
                  Cover Letter
                </h3>

                <div className="company-application-cover-letter">
                  {selectedApplication.coverLetter?.trim() ||
                    "The applicant did not provide a cover letter."}
                </div>
              </section>

              {/* Existing Feedback */}
              {selectedApplication.feedback && (
                <section className="company-application-detail-section">
                  <h3>
                    <MessageSquare size={18} />
                    Previous Company Feedback
                  </h3>

                  <div className="company-application-cover-letter">
                    {selectedApplication.feedback}
                  </div>
                </section>
              )}

              {/* Status Update */}
              <section className="company-application-detail-section">
                <h3>
                  <ClipboardList size={18} />
                  Application Management
                </h3>

                <div className="company-current-status">
                  <span>Current Status</span>

                  <span
                    className={`company-application-status ${getStatusClass(
                      selectedApplication.status,
                    )}`}
                  >
                    {selectedApplication.status}
                  </span>
                </div>

                {selectedApplication.status === "Withdrawn" ? (
                  <div className="company-application-withdrawn-notice">
                    <AlertCircle size={18} />
                    This application was withdrawn by the applicant. Companies
                    cannot update withdrawn applications.
                  </div>
                ) : (
                  <form onSubmit={handleUpdateApplication}>
                    <label htmlFor="company-application-status">
                      Update Status
                    </label>

                    <select
                      id="company-application-status"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      required
                      disabled={updating}
                    >
                      <option value="Under Review">Under Review</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Interview">Interview</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <label htmlFor="company-application-feedback">
                      Company Feedback
                      <span className="optional-label"> (Optional)</span>
                    </label>

                    <textarea
                      id="company-application-feedback"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Write feedback for the candidate..."
                      maxLength={2000}
                      rows={4}
                      disabled={updating}
                    />

                    <div className="company-feedback-character-count">
                      {feedback.length}/2000 characters
                    </div>

                    {updateError && (
                      <div className="company-application-update-error">
                        <AlertCircle size={16} />
                        {updateError}
                      </div>
                    )}

                    {updateSuccess && (
                      <div className="company-application-update-success">
                        <CheckCircle2 size={16} />
                        {updateSuccess}
                      </div>
                    )}

                    <button
                      type="submit"
                      className="company-application-save-btn"
                      disabled={updating}
                    >
                      {updating ? (
                        <>
                          <LoaderCircle className="loading-spinner" size={17} />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save size={17} />
                          Save Changes
                        </>
                      )}
                    </button>
                  </form>
                )}
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyApplications;
