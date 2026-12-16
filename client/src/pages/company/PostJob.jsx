import {useState} from "react";
import {useNavigate, Link} from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  MapPin,
  IndianRupee,
  FileText,
  Send,
  Plus,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import {createCompanyJob} from "../../services/api";
import "./PostJob.css";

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

const PostJob = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const {name, value} = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Job title and job description are required.");
      return;
    }

    const minSalary = Number(form.minSalary || 0);
    const maxSalary = Number(form.maxSalary || 0);
    const minExperience = Number(form.minExperience || 0);
    const maxExperience = Number(form.maxExperience || 0);

    if (maxSalary > 0 && minSalary > maxSalary) {
      setError("Maximum salary must be greater than minimum salary.");
      return;
    }

    if (minExperience > maxExperience) {
      setError("Maximum experience must be greater than minimum experience.");
      return;
    }

    if (form.applicationDeadline) {
      const deadline = new Date(`${form.applicationDeadline}T23:59:59`);

      if (deadline < new Date()) {
        setError("Application deadline cannot be in the past.");
        return;
      }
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
        country: form.country.trim() || "India",
      },

      salary: {
        min: minSalary,
        max: maxSalary,
        currency: form.currency,
        period: form.period,
      },

      experience: {
        min: minExperience,
        max: maxExperience,
      },

      applicationUrl: form.applicationUrl.trim(),

      applicationDeadline: form.applicationDeadline
        ? new Date(`${form.applicationDeadline}T23:59:59`).toISOString()
        : null,
    };

    try {
      setLoading(true);

      const response = await createCompanyJob(jobData);

      setSuccess(
        response.message ||
          "Job submitted successfully and is awaiting admin approval.",
      );

      setForm(initialForm);

      // Give the user time to read the success message.
      setTimeout(() => {
        navigate("/company");
      }, 1800);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit the job. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="post-job-page">
      <Link to="/company" className="post-job-back">
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="post-job-header">
        <div className="post-job-header-icon">
          <BriefcaseBusiness size={25} />
        </div>

        <div>
          <h1>Post a New Job</h1>
          <p>
            Share an opportunity and find the right candidates for your company.
          </p>
        </div>
      </div>

      <form className="post-job-form" onSubmit={handleSubmit}>
        {/* BASIC INFORMATION */}
        <section className="post-job-section">
          <div className="post-job-section-title">
            <FileText size={19} />
            <div>
              <h2>Basic Information</h2>
              <p>Start with the essential details of your job.</p>
            </div>
          </div>

          <div className="post-job-grid">
            <div className="post-job-field full-width">
              <label>Job Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. MERN Stack Developer"
                required
              />
            </div>

            <div className="post-job-field">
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
                <option>Engineering</option>
                <option>Other</option>
              </select>
            </div>

            <div className="post-job-field">
              <label>Employment Type</label>
              <select
                name="employmentType"
                value={form.employmentType}
                onChange={handleChange}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Internship</option>
                <option>Contract</option>
              </select>
            </div>

            <div className="post-job-field">
              <label>Work Mode</label>
              <select
                name="workMode"
                value={form.workMode}
                onChange={handleChange}
              >
                <option>Remote</option>
                <option>Hybrid</option>
                <option>Onsite</option>
              </select>
            </div>

            <div className="post-job-field full-width">
              <label>Job Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the role, responsibilities and what the candidate will work on..."
                rows={6}
                required
              />
            </div>

            <div className="post-job-field full-width">
              <label>Responsibilities</label>
              <textarea
                name="responsibilities"
                value={form.responsibilities}
                onChange={handleChange}
                placeholder={
                  "Build and maintain web applications\nDevelop REST APIs\nCollaborate with the team"
                }
                rows={4}
              />
              <small>Write each responsibility on a separate line.</small>
            </div>

            <div className="post-job-field full-width">
              <label>Requirements</label>
              <textarea
                name="requirements"
                value={form.requirements}
                onChange={handleChange}
                placeholder={
                  "Bachelor's degree or equivalent knowledge\nGood problem-solving skills\nUnderstanding of web development"
                }
                rows={4}
              />
              <small>Write each requirement on a separate line.</small>
            </div>

            <div className="post-job-field full-width">
              <label>Required Skills</label>
              <input
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="React.js, Node.js, Express.js, MongoDB"
              />
              <small>Separate skills using commas.</small>
            </div>
          </div>
        </section>

        {/* LOCATION */}
        <section className="post-job-section">
          <div className="post-job-section-title">
            <MapPin size={19} />
            <div>
              <h2>Job Location</h2>
              <p>Where will the candidate work?</p>
            </div>
          </div>

          <div className="post-job-grid">
            <div className="post-job-field">
              <label>City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Pune"
              />
            </div>

            <div className="post-job-field">
              <label>State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="e.g. Maharashtra"
              />
            </div>

            <div className="post-job-field">
              <label>Country</label>
              <input
                name="country"
                value={form.country}
                onChange={handleChange}
                placeholder="India"
              />
            </div>
          </div>
        </section>

        {/* SALARY AND EXPERIENCE */}
        <section className="post-job-section">
          <div className="post-job-section-title">
            <IndianRupee size={19} />
            <div>
              <h2>Salary & Experience</h2>
              <p>Define compensation and experience requirements.</p>
            </div>
          </div>

          <div className="post-job-grid">
            <div className="post-job-field">
              <label>Minimum Salary</label>
              <input
                type="number"
                name="minSalary"
                min="0"
                value={form.minSalary}
                onChange={handleChange}
                placeholder="300000"
              />
            </div>

            <div className="post-job-field">
              <label>Maximum Salary</label>
              <input
                type="number"
                name="maxSalary"
                min="0"
                value={form.maxSalary}
                onChange={handleChange}
                placeholder="600000"
              />
            </div>

            <div className="post-job-field">
              <label>Currency</label>
              <select
                name="currency"
                value={form.currency}
                onChange={handleChange}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div className="post-job-field">
              <label>Salary Period</label>
              <select name="period" value={form.period} onChange={handleChange}>
                <option>Monthly</option>
                <option>Yearly</option>
                <option>Hourly</option>
              </select>
            </div>

            <div className="post-job-field">
              <label>Minimum Experience (Years)</label>
              <input
                type="number"
                name="minExperience"
                min="0"
                value={form.minExperience}
                onChange={handleChange}
              />
            </div>

            <div className="post-job-field">
              <label>Maximum Experience (Years)</label>
              <input
                type="number"
                name="maxExperience"
                min="0"
                value={form.maxExperience}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        {/* APPLICATION */}
        <section className="post-job-section">
          <div className="post-job-section-title">
            <Send size={19} />
            <div>
              <h2>Application Details</h2>
              <p>Tell candidates how and when to apply.</p>
            </div>
          </div>

          <div className="post-job-grid">
            <div className="post-job-field full-width">
              <label>Application URL</label>
              <input
                type="url"
                name="applicationUrl"
                value={form.applicationUrl}
                onChange={handleChange}
                placeholder="https://example.com/apply"
              />
            </div>

            <div className="post-job-field">
              <label>Application Deadline</label>
              <input
                type="date"
                name="applicationDeadline"
                value={form.applicationDeadline}
                onChange={handleChange}
                min={new Date().toLocaleDateString("en-CA")}
              />
            </div>
          </div>
        </section>

        {/* FEEDBACK */}
        {error && (
          <div className="post-job-alert error">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="post-job-alert success">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
        )}

        {/* ACTIONS */}
        <div className="post-job-actions">
          <button
            type="button"
            className="post-job-cancel"
            onClick={() => navigate("/company")}
            disabled={loading}
          >
            Cancel
          </button>

          <button type="submit" className="post-job-submit" disabled={loading}>
            {loading ? (
              "Submitting..."
            ) : (
              <>
                <Send size={17} />
                Submit for Approval
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
