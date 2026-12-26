import {useEffect, useState} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";

import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  IndianRupee,
  Clock,
  Edit,
  Trash2,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import {
  getMyCompanyJobById,
  updateCompanyJob,
  deleteCompanyJob,
} from "../../services/api";

import "./CompanyJobDetails.css";

const initialForm = {
  title: "",
  description: "",
  responsibilities: "",
  requirements: "",
  skills: "",
  industry: "IT & Software",
  employmentType: "Full-time",
  workMode: "Remote",
  city: "",
  state: "",
  country: "India",
  minSalary: "",
  maxSalary: "",
  currency: "INR",
  period: "Yearly",
  minExperience: "0",
  maxExperience: "2",
  applicationUrl: "",
  applicationDeadline: "",
};

const getDateValue = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().split("T")[0];
};

const getJobFormData = (job) => ({
  title: job.title || "",
  description: job.description || "",
  responsibilities: Array.isArray(job.responsibilities)
    ? job.responsibilities.join("\n")
    : job.responsibilities || "",
  requirements: Array.isArray(job.requirements)
    ? job.requirements.join("\n")
    : job.requirements || "",
  skills: Array.isArray(job.skills) ? job.skills.join(", ") : job.skills || "",
  industry: job.industry || "IT & Software",
  employmentType: job.employmentType || "Full-time",
  workMode: job.workMode || "Remote",
  city: job.location?.city || "",
  state: job.location?.state || "",
  country: job.location?.country || "India",
  minSalary: job.salary?.min ?? "",
  maxSalary: job.salary?.max ?? "",
  currency: job.salary?.currency || "INR",
  period: job.salary?.period || "Yearly",
  minExperience: job.experience?.min ?? "0",
  maxExperience: job.experience?.max ?? "2",
  applicationUrl: job.applicationUrl || "",
  applicationDeadline: getDateValue(job.applicationDeadline),
});

const CompanyJobDetails = () => {
  const {id} = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyCompanyJobById(id);

      const jobData =
        response?.job || response?.data?.job || response?.data || response;

      if (!jobData || !jobData._id) {
        throw new Error("Job details could not be loaded.");
      }

      setJob(jobData);
      setForm(getJobFormData(jobData));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load job details.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const {name, value} = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditCancel = () => {
    setForm(getJobFormData(job));
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Job title and description are required.");
      return;
    }

    if (
      form.minSalary !== "" &&
      form.maxSalary !== "" &&
      Number(form.minSalary) > Number(form.maxSalary)
    ) {
      setError("Minimum salary cannot be greater than maximum salary.");
      return;
    }

    if (
      form.minExperience !== "" &&
      form.maxExperience !== "" &&
      Number(form.minExperience) > Number(form.maxExperience)
    ) {
      setError("Minimum experience cannot be greater than maximum experience.");
      return;
    }

    if (
      form.applicationDeadline &&
      new Date(`${form.applicationDeadline}T23:59:59`) < new Date()
    ) {
      setError("Application deadline cannot be in the past.");
      return;
    }

    const jobData = {
      title: form.title.trim(),
      description: form.description.trim(),

      responsibilities: form.responsibilities
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      requirements: form.requirements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),

      skills: form.skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),

      industry: form.industry,
      employmentType: form.employmentType,
      workMode: form.workMode,

      location: {
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
      },

      salary: {
        min: form.minSalary === "" ? null : Number(form.minSalary),
        max: form.maxSalary === "" ? null : Number(form.maxSalary),
        currency: form.currency,
        period: form.period,
      },

      experience: {
        min: Number(form.minExperience || 0),
        max: Number(form.maxExperience || 0),
      },

      applicationUrl: form.applicationUrl.trim(),
      applicationDeadline: form.applicationDeadline
        ? new Date(`${form.applicationDeadline}T23:59:59`).toISOString()
        : null,
    };

    try {
      setSaving(true);

      await updateCompanyJob(id, jobData);

      setSuccess(
        "Job updated successfully. It has been submitted again for admin approval.",
      );

      setIsEditing(false);

      await fetchJobDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update job. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      await deleteCompanyJob(id);

      navigate("/company", {
        replace: true,
        state: {message: "Job deleted successfully."},
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to delete job. Please try again.",
      );

      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  };

  const getApprovalStatus = () => {
    const status = job?.approvalStatus || "pending";

    if (status === "approved") {
      return {
        label: "Approved",
        className: "approved",
        icon: <CheckCircle2 size={16} />,
      };
    }

    if (status === "rejected") {
      return {
        label: "Rejected",
        className: "rejected",
        icon: <XCircle size={16} />,
      };
    }

    return {
      label: "Pending Approval",
      className: "pending",
      icon: <Clock3 size={16} />,
    };
  };

  const formatSalary = () => {
    if (!job?.salary) return "Not specified";

    const {min, max, currency, period} = job.salary;

    if (min == null && max == null) return "Not specified";

    const formatter = (value) => Number(value).toLocaleString("en-IN");

    const range =
      min != null && max != null
        ? `${formatter(min)} - ${formatter(max)}`
        : min != null
          ? `${formatter(min)}+`
          : `Up to ${formatter(max)}`;

    return `${currency || "INR"} ${range} / ${period || "Yearly"}`;
  };

  const formatLocation = () => {
    const location = job?.location || {};

    return (
      [location.city, location.state, location.country]
        .filter(Boolean)
        .join(", ") || "Location not specified"
    );
  };

  const status = getApprovalStatus();

  if (loading) {
    return (
      <div className="company-job-details-loading">
        <LoaderCircle className="company-job-spinner" size={32} />
        <p>Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="company-job-details-page">
        <Link to="/company" className="company-job-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="company-job-details-error">
          <AlertCircle size={22} />
          <p>{error || "Job not found."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="company-job-details-page">
      <Link to="/company" className="company-job-back">
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>

      <div className="company-job-details-header">
        <div>
          <span className="company-job-details-eyebrow">
            Company Job Management
          </span>

          <h1>{isEditing ? "Edit Job" : job.title}</h1>

          <p>
            {isEditing
              ? "Update your job information."
              : "View and manage your job posting."}
          </p>
        </div>

        {!isEditing && (
          <div className="company-job-details-actions">
            <button
              type="button"
              className="company-job-edit-button"
              onClick={() => {
                setError("");
                setSuccess("");
                setIsEditing(true);
              }}
            >
              <Edit size={17} />
              Edit Job
            </button>

            <button
              type="button"
              className="company-job-delete-button"
              onClick={() => setShowDeleteModal(true)}
            >
              <Trash2 size={17} />
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="company-job-message error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="company-job-message success">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {isEditing ? (
        <form className="company-job-edit-form" onSubmit={handleUpdate}>
          <div className="company-job-form-section">
            <h2>Basic Information</h2>

            <div className="company-job-form-grid">
              <div className="company-job-form-group full-width">
                <label>Job Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g. MERN Stack Developer"
                />
              </div>

              <div className="company-job-form-group">
                <label>Industry</label>
                <select
                  name="industry"
                  value={form.industry}
                  onChange={handleChange}
                >
                  <option>IT & Software</option>
                  <option>Education</option>
                  <option>Healthcare</option>
                  <option>Finance</option>
                  <option>Marketing</option>
                  <option>Design</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="company-job-form-group">
                <label>Employment Type</label>
                <select
                  name="employmentType"
                  value={form.employmentType}
                  onChange={handleChange}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                  <option>Freelance</option>
                </select>
              </div>

              <div className="company-job-form-group">
                <label>Work Mode</label>
                <select
                  name="workMode"
                  value={form.workMode}
                  onChange={handleChange}
                >
                  <option>Remote</option>
                  <option>On-site</option>
                  <option>Hybrid</option>
                </select>
              </div>
            </div>
          </div>

          <div className="company-job-form-section">
            <h2>Job Description</h2>

            <div className="company-job-form-group">
              <label>Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={6}
                required
                placeholder="Describe the job role..."
              />
            </div>

            <div className="company-job-form-group">
              <label>Responsibilities</label>
              <textarea
                name="responsibilities"
                value={form.responsibilities}
                onChange={handleChange}
                rows={4}
                placeholder="Enter each responsibility on a new line"
              />
            </div>

            <div className="company-job-form-group">
              <label>Requirements</label>
              <textarea
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
                rows={4}
                placeholder="Enter each requirement on a new line"
              />
            </div>

            <div className="company-job-form-group">
              <label>Required Skills</label>
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React.js, Node.js, MongoDB"
              />
              <small>Separate skills using commas.</small>
            </div>
          </div>

          <div className="company-job-form-section">
            <h2>Location</h2>

            <div className="company-job-form-grid">
              <div className="company-job-form-group">
                <label>City</label>
                <input name="city" value={form.city} onChange={handleChange} />
              </div>

              <div className="company-job-form-group">
                <label>State</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                />
              </div>

              <div className="company-job-form-group">
                <label>Country</label>
                <input
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="company-job-form-section">
            <h2>Salary and Experience</h2>

            <div className="company-job-form-grid">
              <div className="company-job-form-group">
                <label>Minimum Salary</label>
                <input
                  type="number"
                  min="0"
                  name="minSalary"
                  value={form.minSalary}
                  onChange={handleChange}
                  placeholder="300000"
                />
              </div>

              <div className="company-job-form-group">
                <label>Maximum Salary</label>
                <input
                  type="number"
                  min="0"
                  name="maxSalary"
                  value={form.maxSalary}
                  onChange={handleChange}
                  placeholder="600000"
                />
              </div>

              <div className="company-job-form-group">
                <label>Currency</label>
                <select
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                >
                  <option>INR</option>
                  <option>USD</option>
                  <option>EUR</option>
                </select>
              </div>

              <div className="company-job-form-group">
                <label>Salary Period</label>
                <select
                  name="period"
                  value={form.period}
                  onChange={handleChange}
                >
                  <option>Yearly</option>
                  <option>Monthly</option>
                  <option>Weekly</option>
                  <option>Hourly</option>
                </select>
              </div>

              <div className="company-job-form-group">
                <label>Minimum Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  name="minExperience"
                  value={form.minExperience}
                  onChange={handleChange}
                />
              </div>

              <div className="company-job-form-group">
                <label>Maximum Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  name="maxExperience"
                  value={form.maxExperience}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="company-job-form-section">
            <h2>Application Details</h2>

            <div className="company-job-form-grid">
              <div className="company-job-form-group">
                <label>Application URL</label>
                <input
                  type="url"
                  name="applicationUrl"
                  value={form.applicationUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/apply"
                />
              </div>

              <div className="company-job-form-group">
                <label>Application Deadline</label>
                <input
                  type="date"
                  name="applicationDeadline"
                  value={form.applicationDeadline}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="company-job-form-actions">
            <button
              type="button"
              className="company-job-cancel-button"
              onClick={handleEditCancel}
              disabled={saving}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              type="submit"
              className="company-job-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle className="company-job-spinner" size={17} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="company-job-status-card">
            <div>
              <span className="company-job-status-label">
                Admin Approval Status
              </span>

              <span className={`company-job-status-badge ${status.className}`}>
                {status.icon}
                {status.label}
              </span>
            </div>

            <div className="company-job-publication-status">
              <span className="company-job-status-label">
                Job Publication Status
              </span>
              <strong>{job.status || "Draft"}</strong>
            </div>
          </div>

          {job.approvalStatus === "rejected" && job.rejectionReason && (
            <div className="company-job-rejection-card">
              <div className="company-job-rejection-heading">
                <AlertCircle size={20} />
                <h3>Admin Rejection Reason</h3>
              </div>
              <p>{job.rejectionReason}</p>
            </div>
          )}

          <div className="company-job-overview-card">
            <div className="company-job-overview-item">
              <BriefcaseBusiness size={19} />
              <div>
                <span>Employment Type</span>
                <strong>{job.employmentType || "Not specified"}</strong>
              </div>
            </div>

            <div className="company-job-overview-item">
              <MapPin size={19} />
              <div>
                <span>Location</span>
                <strong>{formatLocation()}</strong>
              </div>
            </div>

            <div className="company-job-overview-item">
              <IndianRupee size={19} />
              <div>
                <span>Salary</span>
                <strong>{formatSalary()}</strong>
              </div>
            </div>

            <div className="company-job-overview-item">
              <Clock size={19} />
              <div>
                <span>Work Mode</span>
                <strong>{job.workMode || "Not specified"}</strong>
              </div>
            </div>
          </div>

          <div className="company-job-content-card">
            <h2>Job Description</h2>
            <p className="company-job-description">
              {job.description || "No description provided."}
            </p>

            {Array.isArray(job.responsibilities) &&
              job.responsibilities.length > 0 && (
                <div className="company-job-content-section">
                  <h3>Responsibilities</h3>
                  <ul>
                    {job.responsibilities.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

            {Array.isArray(job.requirements) && job.requirements.length > 0 && (
              <div className="company-job-content-section">
                <h3>Requirements</h3>
                <ul>
                  {job.requirements.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(job.skills) && job.skills.length > 0 && (
              <div className="company-job-content-section">
                <h3>Required Skills</h3>
                <div className="company-job-skills">
                  {job.skills.map((skill, index) => (
                    <span key={index}>{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="company-job-content-card">
            <h2>Additional Information</h2>

            <div className="company-job-additional-grid">
              <div>
                <span>Industry</span>
                <strong>{job.industry || "Not specified"}</strong>
              </div>

              <div>
                <span>Experience</span>
                <strong>
                  {job.experience
                    ? `${job.experience.min ?? 0} - ${job.experience.max ?? 0} years`
                    : "Not specified"}
                </strong>
              </div>

              <div>
                <span>Application Deadline</span>
                <strong>
                  {job.applicationDeadline
                    ? new Date(job.applicationDeadline).toLocaleDateString(
                        "en-IN",
                      )
                    : "Not specified"}
                </strong>
              </div>

              <div>
                <span>Posted On</span>
                <strong>
                  {job.createdAt
                    ? new Date(job.createdAt).toLocaleDateString("en-IN")
                    : "Not available"}
                </strong>
              </div>
            </div>

            {job.applicationUrl && (
              <a
                href={job.applicationUrl}
                target="_blank"
                rel="noreferrer"
                className="company-job-application-link"
              >
                View Application Link
              </a>
            )}
          </div>
        </>
      )}

      {showDeleteModal && (
        <div
          className="company-job-modal-overlay"
          onClick={() => !deleting && setShowDeleteModal(false)}
        >
          <div
            className="company-job-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="company-job-modal-icon">
              <Trash2 size={24} />
            </div>

            <h2>Delete Job?</h2>

            <p>
              Are you sure you want to delete <strong>{job.title}</strong>? This
              action cannot be undone.
            </p>

            <div className="company-job-modal-actions">
              <button
                type="button"
                className="company-job-modal-cancel"
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="company-job-modal-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <LoaderCircle className="company-job-spinner" size={16} />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Job
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyJobDetails;
