
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  FileSearch,
  BrainCircuit,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await login(formData.email.trim(), formData.password);

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LEFT BRANDING PANEL */}
      <section className="login-visual">
        <Link to="/login" className="login-visual-brand">
          <div className="login-logo">
            <BriefcaseBusiness size={23} />
          </div>

          <span>
            ApplyMate <strong>AI</strong>
          </span>
        </Link>

        <div className="login-visual-content">
          <div className="login-badge">
            <Sparkles size={14} />
            AI-POWERED CAREER PLATFORM
          </div>

          <h1>
            Your next opportunity
            <br />
            starts <span>here.</span>
          </h1>

          <p className="login-visual-description">
            Find opportunities that match your skills. Let AI help
            you move closer to your dream career.
          </p>

          <div className="login-feature-list">
            <div className="login-feature">
              <div className="login-feature-icon">
                <FileSearch size={19} />
              </div>

              <div>
                <h3>Smart CV Matching</h3>
                <p>Discover jobs that match your skills.</p>
              </div>

              <CheckCircle2 size={17} className="login-feature-check" />
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <Sparkles size={19} />
              </div>

              <div>
                <h3>AI Cover Letters</h3>
                <p>Create personalized job applications.</p>
              </div>

              <CheckCircle2 size={17} className="login-feature-check" />
            </div>

            <div className="login-feature">
              <div className="login-feature-icon">
                <BrainCircuit size={19} />
              </div>

              <div>
                <h3>AI Interview Preparation</h3>
                <p>Build confidence before every interview.</p>
              </div>

              <CheckCircle2 size={17} className="login-feature-check" />
            </div>
          </div>
        </div>

        <div className="login-visual-footer">
          © 2026 ApplyMate AI. Your career, powered by AI.
        </div>
      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="login-form-panel">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <div className="login-logo">
              <BriefcaseBusiness size={21} />
            </div>

            <span>
              ApplyMate <strong>AI</strong>
            </span>
          </div>

          <div className="login-form-heading">
            <span className="login-form-eyebrow">WELCOME BACK</span>
            <h2>Login to your account</h2>
            <p>
              Enter your details to continue your career journey.
            </p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="login-field">
              <label htmlFor="login-email">Email Address</label>

              <div className="login-input">
                <Mail size={18} />

                <input
                  id="login-email"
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

            <div className="login-field">
              <div className="login-password-label">
                <label htmlFor="login-password">Password</label>
              </div>

              <div className="login-input">
                <Lock size={18} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <span>NEW TO APPLYMATE?</span>
          </div>

          <div className="login-registration-links">
            <Link to="/register" className="login-register-link">
              Create Job Seeker Account
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/company/register"
              className="login-register-link"
            >
              Register as a Company
              <ArrowRight size={16} />
            </Link>
          </div>

          <p className="login-bottom-note">
            By continuing, you agree to use ApplyMate AI responsibly.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Login;
