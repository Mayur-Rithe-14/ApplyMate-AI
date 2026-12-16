import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {
  BriefcaseBusiness,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  FileSearch,
  BrainCircuit,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import {useAuth} from "../../context/AuthContext";
import "./Auth.css";

const Register = () => {
  const navigate = useNavigate();
  const {register} = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // Password strength calculation
  const getPasswordStrength = () => {
    const password = formData.password;

    if (!password) {
      return {score: 0, label: "", color: ""};
    }

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
      return {score, label: "Weak", color: "#ef4444"};
    }

    if (score <= 4) {
      return {score, label: "Medium", color: "#f59e0b"};
    }

    return {score, label: "Strong", color: "#16a34a"};
  };

  const passwordStrength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register(
        formData.name.trim(),
        formData.email.trim(),
        formData.password,
      );

      navigate("/", {replace: true});
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      {/* LEFT BRANDING PANEL */}
      <section className="register-visual">
        <Link to="/register" className="register-visual-brand">
          <div className="register-logo">
            <BriefcaseBusiness size={23} />
          </div>

          <span>
            ApplyMate <strong>AI</strong>
          </span>
        </Link>

        <div className="register-visual-content">
          <div className="register-badge">
            <Sparkles size={14} />
            YOUR CAREER STARTS HERE
          </div>

          <h1>
            Build your future.
            <br />
            Find your <span>opportunity.</span>
          </h1>

          <p className="register-visual-description">
            Create your account and discover smarter ways to find jobs, prepare
            applications, and grow your career.
          </p>

          <div className="register-benefits">
            <div>
              <CheckCircle2 size={18} />
              <span>Find jobs matching your skills</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Get AI-powered CV insights</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Prepare for interviews with AI</span>
            </div>
          </div>

          <div className="register-preview">
            <div className="register-preview-icon">
              <BrainCircuit size={23} />
            </div>

            <div>
              <span>YOUR CAREER ASSISTANT</span>
              <h3>One account. Smarter opportunities.</h3>
              <p>Let AI make your job search more focused.</p>
            </div>
          </div>
        </div>

        <div className="register-visual-footer">
          © 2026 ApplyMate AI. Your career, powered by AI.
        </div>
      </section>

      {/* RIGHT REGISTRATION PANEL */}
      <section className="register-form-panel">
        <div className="register-form-container">
          <div className="register-mobile-brand">
            <div className="register-logo">
              <BriefcaseBusiness size={21} />
            </div>

            <span>
              ApplyMate <strong>AI</strong>
            </span>
          </div>

          <div className="register-form-heading">
            <span className="register-eyebrow">JOB SEEKER REGISTRATION</span>

            <h2>Create your account</h2>

            <p>Join ApplyMate AI and take the next step in your career.</p>
          </div>

          {error && (
            <div className="register-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="register-form">
            {/* FULL NAME */}
            <div className="register-field">
              <label htmlFor="register-name">Full Name</label>

              <div className="register-input">
                <User size={18} />

                <input
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            {/* EMAIL */}
            <div className="register-field">
              <label htmlFor="register-email">Email Address</label>

              <div className="register-input">
                <Mail size={18} />

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="register-field">
              <label htmlFor="register-password">Password</label>

              <div className="register-input">
                <Lock size={18} />

                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* PASSWORD STRENGTH */}
              {formData.password && (
                <div className="password-strength">
                  <div className="password-strength-bars">
                    {[1, 2, 3, 4, 5].map((item) => (
                      <span
                        key={item}
                        style={{
                          background:
                            item <= passwordStrength.score
                              ? passwordStrength.color
                              : "#e2e8f0",
                        }}
                      />
                    ))}
                  </div>

                  <div className="password-strength-info">
                    <span>Password strength</span>

                    <strong style={{color: passwordStrength.color}}>
                      {passwordStrength.label}
                    </strong>
                  </div>
                </div>
              )}

              <p className="register-field-hint">Use at least 8 characters.</p>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="register-field">
              <label htmlFor="confirm-password">Confirm Password</label>

              <div className="register-input">
                <ShieldCheck size={18} />

                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {formData.confirmPassword && (
                <p
                  className={
                    formData.password === formData.confirmPassword
                      ? "password-match success"
                      : "password-match error"
                  }
                >
                  {formData.password === formData.confirmPassword
                    ? "Passwords match"
                    : "Passwords do not match"}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? (
                "Creating account..."
              ) : (
                <>
                  Create Job Seeker Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="register-divider">
            <span>ALREADY HAVE AN ACCOUNT?</span>
          </div>

          <Link to="/login" className="register-login-link">
            Sign in to your account
            <ArrowRight size={16} />
          </Link>

          <div className="register-company-note">
            <Building2Icon />
            <span>Hiring talent?</span>

            <Link to="/company/register">Register your company</Link>
          </div>

          <p className="register-bottom-note">
            Your information is protected by ApplyMate AI.
          </p>
        </div>
      </section>
    </div>
  );
};

// Small icon component for company registration link.
const Building2Icon = () => <BriefcaseBusiness size={17} />;

export default Register;
