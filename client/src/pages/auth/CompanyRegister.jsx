import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  Mail,
  Lock,
  Phone,
  Globe,
  MapPin,
  Factory,
  FileText,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import {useAuth} from "../../context/AuthContext";
import "./Auth.css";

const CompanyRegister = () => {
  const navigate = useNavigate();
  const {registerCompany} = useAuth();

  const [formData, setFormData] = useState({
    companyName: "",
    email: "",
    password: "",
    website: "",
    industry: "",
    description: "",
    phone: "",
    address: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const {name, value} = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await registerCompany({
        ...formData,
        companyName: formData.companyName.trim(),
        email: formData.email.trim(),
        industry: formData.industry.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        website: formData.website.trim(),
        description: formData.description.trim(),
      });

      setSuccess(
        response.message ||
          "Company registered successfully. Your account is awaiting admin verification."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Company registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordChecks = [
    {label: "At least 8 characters", valid: formData.password.length >= 8},
    {label: "One uppercase letter", valid: /[A-Z]/.test(formData.password)},
    {label: "One number", valid: /\d/.test(formData.password)},
  ];

  return (
    <div className="company-register-page">
      <div className="company-register-container">

        {/* Left Branding Panel */}
        <section className="company-register-brand">
          <Link to="/login" className="company-register-logo">
            <div className="company-register-logo-icon">
              <BriefcaseBusiness size={24} />
            </div>
            <span>ApplyMate <strong>AI</strong></span>
          </Link>

          <div className="company-register-brand-content">
            <div className="company-register-badge">
              <Sparkles size={15} />
              AI-Powered Recruitment
            </div>

            <h1>
              Build your team.
              <br />
              Find the right talent.
            </h1>

            <p>
              Create your company account and connect with candidates
              whose skills match your hiring requirements.
            </p>

            <div className="company-register-features">
              <div className="company-register-feature">
                <div className="company-register-feature-icon">
                  <CheckCircle2 size={19} />
                </div>
                <div>
                  <h3>Smart Candidate Matching</h3>
                  <p>Discover candidates based on their skills.</p>
                </div>
              </div>

              <div className="company-register-feature">
                <div className="company-register-feature-icon">
                  <BriefcaseBusiness size={19} />
                </div>
                <div>
                  <h3>Manage Job Listings</h3>
                  <p>Create and manage your job opportunities.</p>
                </div>
              </div>

              <div className="company-register-feature">
                <div className="company-register-feature-icon">
                  <Sparkles size={19} />
                </div>
                <div>
                  <h3>AI-Powered Recruitment</h3>
                  <p>Make your hiring process more efficient.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="company-register-brand-footer">
            © 2026 ApplyMate AI. Your career, powered by AI.
          </p>
        </section>

        {/* Right Registration Panel */}
        <section className="company-register-form-panel">
          <div className="company-register-form-wrapper">

            {success ? (
              <div className="company-register-success">
                <div className="company-register-success-icon">
                  <CheckCircle2 size={38} />
                </div>

                <h2>Registration Successful!</h2>

                <p>{success}</p>

                <div className="company-register-notice">
                  Your company account is pending admin verification.
                  You can continue to your dashboard and check your
                  account status there.
                </div>

                <button
                  type="button"
                  className="company-register-submit"
                  onClick={() => navigate("/", {replace: true})}
                >
                  Continue to Dashboard
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <>
                <div className="company-register-heading">
                  <span className="company-register-eyebrow">
                    COMPANY REGISTRATION
                  </span>

                  <h2>Create your company account</h2>

                  <p>
                    Register your organization and start finding the
                    right talent.
                  </p>
                </div>

                {error && (
                  <div className="company-register-error">
                    {error}
                  </div>
                )}

                <form
                  className="company-register-form"
                  onSubmit={handleSubmit}
                >
                  {/* Company Name */}
                  <div className="company-register-field">
                    <label htmlFor="companyName">Company Name *</label>
                    <div className="company-register-input">
                      <Building2 size={18} />
                      <input
                        id="companyName"
                        type="text"
                        name="companyName"
                        placeholder="Enter company name"
                        value={formData.companyName}
                        onChange={handleChange}
                        minLength={2}
                        maxLength={60}
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="company-register-field">
                    <label htmlFor="companyEmail">Company Email *</label>
                    <div className="company-register-input">
                      <Mail size={18} />
                      <input
                        id="companyEmail"
                        type="email"
                        name="email"
                        placeholder="company@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="company-register-field">
                    <label htmlFor="companyPassword">Password *</label>
                    <div className="company-register-input">
                      <Lock size={18} />
                      <input
                        id="companyPassword"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={handleChange}
                        minLength={8}
                        required
                      />

                      <button
                        type="button"
                        className="company-register-password-toggle"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>

                    <div className="company-register-password-checks">
                      {passwordChecks.map((check) => (
                        <span
                          key={check.label}
                          className={check.valid ? "valid" : ""}
                        >
                          <CheckCircle2 size={13} />
                          {check.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Industry and Phone */}
                  <div className="company-register-grid">
                    <div className="company-register-field">
                      <label htmlFor="industry">Industry *</label>
                      <div className="company-register-input">
                        <Factory size={18} />
                        <input
                          id="industry"
                          type="text"
                          name="industry"
                          placeholder="e.g. IT"
                          value={formData.industry}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="company-register-field">
                      <label htmlFor="phone">Phone Number *</label>
                      <div className="company-register-input">
                        <Phone size={18} />
                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          placeholder="Enter phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="company-register-field">
                    <label htmlFor="address">Company Address *</label>
                    <div className="company-register-input">
                      <MapPin size={18} />
                      <input
                        id="address"
                        type="text"
                        name="address"
                        placeholder="Enter company address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div className="company-register-field">
                    <label htmlFor="website">
                      Company Website <span>(Optional)</span>
                    </label>
                    <div className="company-register-input">
                      <Globe size={18} />
                      <input
                        id="website"
                        type="url"
                        name="website"
                        placeholder="https://example.com"
                        value={formData.website}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="company-register-field">
                    <label htmlFor="description">
                      Company Description <span>(Optional)</span>
                    </label>
                    <div className="company-register-textarea">
                      <FileText size={18} />
                      <textarea
                        id="description"
                        name="description"
                        placeholder="Tell us about your company..."
                        value={formData.description}
                        onChange={handleChange}
                        rows={3}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="company-register-submit"
                    disabled={loading}
                  >
                    {loading ? "Creating Account..." : "Register Company"}
                    {!loading && <ArrowRight size={18} />}
                  </button>
                </form>

                <div className="company-register-links">
                  <p>
                    Already have an account? <Link to="/login">Login</Link>
                  </p>

                  <p>
                    Looking for a job?{" "}
                    <Link to="/register">Register as Job Seeker</Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CompanyRegister;
