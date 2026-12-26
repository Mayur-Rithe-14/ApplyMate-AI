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
} from "lucide-react";

import {getJobById} from "../services/api";

import "./JobDetails.css";

const JobDetails = () => {
  const {id} = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
      {/* Back Navigation */}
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
          {job.applicationUrl ? (
            <a
              href={job.applicationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="job-details-apply-button"
            >
              Apply Now
              <ExternalLink size={17} />
            </a>
          ) : (
            <button className="job-details-apply-disabled" disabled>
              Application Link Unavailable
            </button>
          )}
        </div>
      </section>

      {/* Main Content */}
      <div className="job-details-layout">
        <main className="job-details-content">
          {/* Description */}
          <section className="job-details-section">
            <h2>Job Description</h2>
            <p className="job-details-description">{job.description}</p>
          </section>

          {/* Responsibilities */}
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

          {/* Requirements */}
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

          {/* Skills */}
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
    </div>
  );
};

export default JobDetails;
