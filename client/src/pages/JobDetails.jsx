import {useEffect, useState} from "react";
import {useParams, useNavigate} from "react-router-dom";

import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  MapPin,
  Clock,
  Banknote,
  CalendarDays,
  GraduationCap,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  AlertCircle,
  X,
  FileText,
  Send,
  CheckCircle,
} from "lucide-react";

import {getJobById, applyForJob} from "../services/api";

import "./JobDetails.css";

const JobDetails = () => {
  const {id} = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Application Modal
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getJobById(id);

        setJob(response.job || null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load job details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const formatSalary = () => {
    if (!job?.salary) return "Not disclosed";

    const {min, max, currency, period} = job.salary;

    if (!min && !max) return "Not disclosed";

    const formatter = new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    });

    const symbol = currency === "INR" ? "₹" : `${currency} `;

    if (min && max) {
      return `${symbol}${formatter.format(min)} - ${symbol}${formatter.format(max)} / ${period}`;
    }

    if (min) {
      return `From ${symbol}${formatter.format(min)} / ${period}`;
    }

    return `Up to ${symbol}${formatter.format(max)} / ${period}`;
  };

  const formatExperience = () => {
    const min = job?.experience?.min ?? 0;
    const max = job?.experience?.max ?? 0;

    if (min === max) return `${min} years`;

    return `${min} - ${max} years`;
  };

  const formatLocation = () => {
    const {city, state, country} = job?.location || {};

    return (
      [city, state, country].filter(Boolean).join(", ") ||
      "Location not specified"
    );
  };

  const formatDeadline = () => {
    if (!job?.applicationDeadline) return "Not specified";

    return new Date(job.applicationDeadline).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatWorkMode = (mode) => {
    if (mode === "Onsite") return "On-site";
    return mode || "Not specified";
  };

  const handleApplyClick = () => {
    if (!job.companyId) {
      if (job.applicationUrl) {
        window.open(job.applicationUrl, "_blank", "noopener,noreferrer");
      } else {
        setApplyError(
          "This job does not currently support online applications.",
        );
      }

      return;
    }

    setApplyError("");
    setCoverLetter("");
    setApplySuccess(false);
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();

    try {
      setApplying(true);
      setApplyError("");

      await applyForJob({
        jobId: job._id,
        coverLetter: coverLetter.trim(),
      });

      setApplySuccess(true);
    } catch (err) {
      setApplyError(
        err.response?.data?.message ||
          "Failed to submit application. Please try again.",
      );
    } finally {
      setApplying(false);
    }
  };

  const closeApplyModal = () => {
    if (applying) return;

    setShowApplyModal(false);
    setApplyError("");
    setApplySuccess(false);
  };

  if (loading) {
    return (
      <div className="job-details-loading">
        <LoaderCircle size={30} className="job-details-spinner" />
        <p>Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-details-error">
        <AlertCircle size={40} />
        <h2>Job Details Unavailable</h2>
        <p>{error || "This job could not be found."}</p>

        <button onClick={() => navigate("/jobs")}>
          <ArrowLeft size={17} />
          Back to Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="job-details-page">
      <button className="job-details-back" onClick={() => navigate("/jobs")}>
        <ArrowLeft size={18} />
        Back to Browse Jobs
      </button>

      {/* Job Header */}
      <section className="job-details-header">
        <div className="job-details-header-main">
          <div className="job-details-company-icon">
            {job.companyLogo ? (
              <img src={job.companyLogo} alt={job.company} />
            ) : (
              <Building2 size={30} />
            )}
          </div>

          <div className="job-details-heading">
            <p className="job-details-industry">{job.industry}</p>
            <h1>{job.title}</h1>
            <p className="job-details-company-name">{job.company}</p>

            <div className="job-details-meta">
              <span>
                <MapPin size={15} />
                {job.location?.city || "Location not specified"}
              </span>

              <span>
                <BriefcaseBusiness size={15} />
                {job.employmentType}
              </span>

              <span>
                <Clock size={15} />
                {formatWorkMode(job.workMode)}
              </span>
            </div>
          </div>
        </div>

        <div className="job-details-header-action">
          <button
            className="job-details-apply-button"
            onClick={handleApplyClick}
          >
            Apply Now
            {job.companyId ? <Send size={17} /> : <ExternalLink size={17} />}
          </button>
        </div>
      </section>

      {applyError && !showApplyModal && (
        <div className="applications-error">{applyError}</div>
      )}

      {/* Main Content */}
      <div className="job-details-layout">
        <main className="job-details-content">
          <section className="job-details-section">
            <h2>Job Description</h2>
            <p className="job-details-description">{job.description}</p>
          </section>

          <section className="job-details-section">
            <h2>Key Responsibilities</h2>

            {job.responsibilities?.length > 0 ? (
              <ul className="job-details-list">
                {job.responsibilities.map((item, index) => (
                  <li key={index}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="job-details-muted">
                No responsibilities specified.
              </p>
            )}
          </section>

          <section className="job-details-section">
            <h2>Requirements</h2>

            {job.requirements?.length > 0 ? (
              <ul className="job-details-list">
                {job.requirements.map((item, index) => (
                  <li key={index}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="job-details-muted">No requirements specified.</p>
            )}
          </section>

          <section className="job-details-section">
            <h2>Required Skills</h2>

            {job.skills?.length > 0 ? (
              <div className="job-details-skills">
                {job.skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))}
              </div>
            ) : (
              <p className="job-details-muted">No skills specified.</p>
            )}
          </section>
        </main>

        {/* Sidebar */}
        <aside className="job-details-sidebar">
          <section className="job-details-info-card">
            <h2>Job Overview</h2>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <Banknote size={19} />
              </div>
              <div>
                <span>Salary</span>
                <strong>{formatSalary()}</strong>
              </div>
            </div>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <GraduationCap size={19} />
              </div>
              <div>
                <span>Experience</span>
                <strong>{formatExperience()}</strong>
              </div>
            </div>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <BriefcaseBusiness size={19} />
              </div>
              <div>
                <span>Employment Type</span>
                <strong>{job.employmentType}</strong>
              </div>
            </div>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <MapPin size={19} />
              </div>
              <div>
                <span>Location</span>
                <strong>{formatLocation()}</strong>
              </div>
            </div>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <Clock size={19} />
              </div>
              <div>
                <span>Work Mode</span>
                <strong>{formatWorkMode(job.workMode)}</strong>
              </div>
            </div>

            <div className="job-overview-item">
              <div className="job-overview-icon">
                <CalendarDays size={19} />
              </div>
              <div>
                <span>Application Deadline</span>
                <strong>{formatDeadline()}</strong>
              </div>
            </div>
          </section>

          <section className="job-details-company-card">
            <h3>About the Company</h3>

            <div className="job-details-company-profile">
              <Building2 size={20} />
              <strong>{job.company}</strong>
            </div>

            <p>
              Explore this opportunity and learn more about the role available
              at {job.company}.
            </p>
          </section>
        </aside>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="apply-modal-overlay" onClick={closeApplyModal}>
          <div className="apply-modal" onClick={(e) => e.stopPropagation()}>
            <div className="apply-modal-header">
              <div>
                <span className="apply-modal-label">Job Application</span>
                <h2>{job.title}</h2>
                <p>{job.company}</p>
              </div>

              <button
                className="apply-modal-close"
                type="button"
                onClick={closeApplyModal}
                disabled={applying}
                aria-label="Close application modal"
              >
                <X size={20} />
              </button>
            </div>

            {applySuccess ? (
              <div className="apply-modal-success">
                <div className="apply-success-icon">
                  <CheckCircle size={38} />
                </div>

                <h2>Application Submitted!</h2>

                <p>
                  Your application for <strong>{job.title}</strong> at{" "}
                  <strong>{job.company}</strong> has been submitted
                  successfully.
                </p>

                <button
                  type="button"
                  className="apply-modal-submit"
                  onClick={() => navigate("/applications")}
                >
                  View My Applications
                </button>

                <button
                  type="button"
                  className="apply-modal-secondary"
                  onClick={closeApplyModal}
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                className="apply-modal-form"
                onSubmit={handleSubmitApplication}
              >
                <div className="apply-resume-info">
                  <FileText size={21} />

                  <div>
                    <strong>Your saved resume</strong>
                    <p>
                      ApplyMate AI will attach your existing uploaded resume
                      automatically.
                    </p>
                  </div>
                </div>

                <label htmlFor="application-cover-letter">
                  Cover Letter <span>(Optional)</span>
                </label>

                <textarea
                  id="application-cover-letter"
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Introduce yourself and explain why you're a good fit for this role..."
                  maxLength={5000}
                  rows={7}
                />

                <div className="apply-cover-letter-count">
                  {coverLetter.length}/5000 characters
                </div>

                {applyError && (
                  <div className="apply-modal-error">
                    <AlertCircle size={17} />
                    <span>{applyError}</span>
                  </div>
                )}

                <div className="apply-modal-actions">
                  <button
                    type="button"
                    className="apply-modal-secondary"
                    onClick={closeApplyModal}
                    disabled={applying}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="apply-modal-submit"
                    disabled={applying}
                  >
                    {applying ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="job-details-spinner"
                        />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={17} />
                        Submit Application
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
