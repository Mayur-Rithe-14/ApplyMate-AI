import {useEffect, useState} from "react";
import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import {useNavigate} from "react-router-dom";
import {getAllCompanies} from "../../services/api";

import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCompanies();
      setCompanies(response.companies || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const pending = companies.filter(
    (company) => company.verificationStatus === "pending",
  ).length;

  const approved = companies.filter(
    (company) => company.verificationStatus === "approved",
  ).length;

  const rejected = companies.filter(
    (company) => company.verificationStatus === "rejected",
  ).length;

  const recentCompanies = [...companies]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const stats = [
    {
      title: "Total Companies",
      value: companies.length,
      icon: Building2,
      color: "blue",
    },
    {
      title: "Pending Approvals",
      value: pending,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Approved Companies",
      value: approved,
      icon: CheckCircle2,
      color: "green",
    },
    {
      title: "Rejected Companies",
      value: rejected,
      icon: XCircle,
      color: "red",
    },
  ];

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-dashboard-header">
        <div>
          <span className="admin-dashboard-eyebrow">ADMINISTRATION</span>

          <h1>Dashboard</h1>

          <p>Monitor company registrations and platform activity.</p>
        </div>

        <button
          className="admin-dashboard-refresh"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {error && <div className="admin-dashboard-error">{error}</div>}

      {/* Statistics */}
      <div className="admin-dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="admin-dashboard-stat" key={stat.title}>
              <div className={`dashboard-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <span>{stat.title}</span>
                <h2>{loading ? "—" : stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="admin-dashboard-content">
        {/* Recent Companies */}
        <section className="admin-dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Recent Registrations</h2>
              <p>Latest companies registered on ApplyMate AI.</p>
            </div>

            <button onClick={() => navigate("/admin/companies")}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          {loading ? (
            <div className="dashboard-empty">Loading registrations...</div>
          ) : recentCompanies.length === 0 ? (
            <div className="dashboard-empty">
              <Building2 size={35} />
              <p>No company registrations yet.</p>
            </div>
          ) : (
            <div className="recent-company-list">
              {recentCompanies.map((company) => (
                <div className="recent-company-item" key={company._id}>
                  <div className="recent-company-icon">
                    <Building2 size={20} />
                  </div>

                  <div className="recent-company-info">
                    <h3>{company.companyName}</h3>
                    <span>{company.industry || "Industry not specified"}</span>
                  </div>

                  <div className="recent-company-meta">
                    <span
                      className={`dashboard-status ${
                        company.verificationStatus || "pending"
                      }`}
                    >
                      {company.verificationStatus || "pending"}
                    </span>

                    <span className="recent-company-date">
                      <CalendarDays size={13} />
                      {formatDate(company.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="admin-dashboard-panel dashboard-quick-panel">
          <div className="dashboard-panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your platform.</p>
            </div>
          </div>

          <button
            className="dashboard-quick-action"
            onClick={() => navigate("/admin/companies")}
          >
            <div className="quick-action-icon">
              <Building2 size={20} />
            </div>

            <div>
              <h3>Manage Companies</h3>
              <p>Review company registrations.</p>
            </div>

            <ArrowRight size={18} />
          </button>

          <button
            className="dashboard-quick-action"
            onClick={() => navigate("/admin/companies")}
          >
            <div className="quick-action-icon pending">
              <Clock size={20} />
            </div>

            <div>
              <h3>Pending Approvals</h3>
              <p>{loading ? "Loading..." : `${pending} companies waiting`}</p>
            </div>

            <ArrowRight size={18} />
          </button>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
