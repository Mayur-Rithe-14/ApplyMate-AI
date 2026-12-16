import {useEffect, useState} from "react";

import {
  Building2,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Globe,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import {
  getAllCompanies,
  approveCompany,
  rejectCompany,
} from "../../services/api";

import "./Companies.css";

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [confirmation, setConfirmation] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Fetch companies
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllCompanies();

      setCompanies(response.companies || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load companies. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Open confirmation modal
  const openConfirmation = (type, company) => {
    setError("");
    setRejectionReason("");
    setConfirmation({type, company});
  };

  // Close confirmation modal
  const closeConfirmation = () => {
    if (actionLoading) return;

    setConfirmation(null);
    setRejectionReason("");
  };

  // Confirm company action
  const handleConfirmAction = async () => {
    if (!confirmation || actionLoading) return;

    const {type, company} = confirmation;

    if (type === "reject" && !rejectionReason.trim()) {
      setError("Please provide a rejection reason.");
      return;
    }

    try {
      setActionLoading(company._id);
      setError("");

      if (type === "approve") {
        await approveCompany(company._id);
      } else if (type === "reject") {
        await rejectCompany(company._id, rejectionReason.trim());
      }

      setConfirmation(null);
      setRejectionReason("");

      await fetchCompanies();
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${type} this company.`,
      );
    } finally {
      setActionLoading("");
    }
  };

  // Modal content
  const confirmationDetails = {
    approve: {
      title: "Approve Company?",
      description:
        "Are you sure you want to approve this company? The company will be able to access approved company features.",
      buttonText: "Approve Company",
      icon: <CheckCircle2 size={25} />,
      className: "approve",
    },
    reject: {
      title: "Reject Company?",
      description:
        "Please provide a reason for rejecting this company registration.",
      buttonText: "Reject Company",
      icon: <XCircle size={25} />,
      className: "reject",
    },
  };

  // Filter companies
  const filteredCompanies = companies.filter((company) => {
    const statusMatches =
      activeFilter === "all" || company.verificationStatus === activeFilter;

    const searchValue = searchTerm.toLowerCase();

    const searchMatches =
      company.companyName?.toLowerCase().includes(searchValue) ||
      company.industry?.toLowerCase().includes(searchValue) ||
      company.user?.name?.toLowerCase().includes(searchValue) ||
      company.user?.email?.toLowerCase().includes(searchValue);

    return statusMatches && searchMatches;
  });

  // Status badge
  const getStatusClass = (status) => {
    return `company-status ${status || "pending"}`;
  };

  const getStatusIcon = (status) => {
    if (status === "approved") return <CheckCircle2 size={15} />;
    if (status === "rejected") return <XCircle size={15} />;
    return <Clock size={15} />;
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const pendingCount = companies.filter(
    (company) => company.verificationStatus === "pending",
  ).length;

  const approvedCount = companies.filter(
    (company) => company.verificationStatus === "approved",
  ).length;

  const rejectedCount = companies.filter(
    (company) => company.verificationStatus === "rejected",
  ).length;

  return (
    <div className="admin-companies-page">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <span className="admin-page-eyebrow">ADMINISTRATION</span>

          <h1>Company Management</h1>

          <p>Review registered companies and manage their verification.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchCompanies}
          disabled={loading || Boolean(actionLoading)}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="company-stats-grid">
        <div className="company-stat-card">
          <div className="company-stat-icon total">
            <Building2 size={21} />
          </div>

          <div>
            <span>Total Companies</span>
            <h2>{companies.length}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon pending">
            <Clock size={21} />
          </div>

          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon approved">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Approved</span>
            <h2>{approvedCount}</h2>
          </div>
        </div>

        <div className="company-stat-card">
          <div className="company-stat-icon rejected">
            <XCircle size={21} />
          </div>

          <div>
            <span>Rejected</span>
            <h2>{rejectedCount}</h2>
          </div>
        </div>
      </div>

      {/* Company List */}
      <section className="admin-companies-section">
        <div className="companies-section-header">
          <div>
            <h2>Registered Companies</h2>
            <p>Review company information and verification status.</p>
          </div>

          <div className="company-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="company-filter-tabs">
          {[
            {label: "All", value: "all"},
            {label: "Pending", value: "pending"},
            {label: "Approved", value: "approved"},
            {label: "Rejected", value: "rejected"},
          ].map((filter) => (
            <button
              key={filter.value}
              className={activeFilter === filter.value ? "active" : ""}
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="companies-error">
            <XCircle size={18} />
            {error}
          </div>
        )}

        {/* Loading and Company List */}
        {loading ? (
          <div className="companies-loading">
            <LoaderCircle size={30} className="refresh-spinning" />
            <p>Loading companies...</p>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="companies-empty">
            <Building2 size={42} />

            <h3>No companies found</h3>

            <p>No companies match your current search or filter.</p>
          </div>
        ) : (
          <div className="companies-list">
            {filteredCompanies.map((company) => (
              <article className="company-management-card" key={company._id}>
                <div className="company-card-top">
                  <div className="company-card-identity">
                    <div className="company-avatar">
                      <Building2 size={25} />
                    </div>

                    <div>
                      <h3>{company.companyName}</h3>
                      <span>{company.industry}</span>
                    </div>
                  </div>

                  <span className={getStatusClass(company.verificationStatus)}>
                    {getStatusIcon(company.verificationStatus)}
                    {company.verificationStatus || "pending"}
                  </span>
                </div>

                <div className="company-details-grid">
                  <div className="company-detail">
                    <Mail size={16} />
                    <span>{company.user?.email || "No email available"}</span>
                  </div>

                  <div className="company-detail">
                    <Phone size={16} />
                    <span>{company.phone || "No phone available"}</span>
                  </div>

                  <div className="company-detail">
                    <MapPin size={16} />
                    <span>{company.address || "No address available"}</span>
                  </div>

                  <div className="company-detail">
                    <CalendarDays size={16} />
                    <span>Registered: {formatDate(company.createdAt)}</span>
                  </div>

                  {company.website && (
                    <div className="company-detail">
                      <Globe size={16} />
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {company.website}
                      </a>
                    </div>
                  )}

                  <div className="company-detail">
                    <Building2 size={16} />
                    <span>
                      Contact: {company.user?.name || "Not available"}
                    </span>
                  </div>
                </div>

                {company.rejectionReason && (
                  <div className="company-rejection-reason">
                    <strong>Rejection reason:</strong> {company.rejectionReason}
                  </div>
                )}

                {company.verificationStatus === "pending" && (
                  <div className="company-card-actions">
                    <button
                      className="company-approve-btn"
                      onClick={() => openConfirmation("approve", company)}
                      disabled={Boolean(actionLoading)}
                    >
                      <CheckCircle2 size={17} />
                      Approve
                    </button>

                    <button
                      className="company-reject-btn"
                      onClick={() => openConfirmation("reject", company)}
                      disabled={Boolean(actionLoading)}
                    >
                      <XCircle size={17} />
                      Reject
                    </button>

                    {actionLoading === company._id && (
                      <span className="company-action-loading">
                        Processing...
                      </span>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Custom Confirmation Modal */}
      {confirmation && (
        <div
          className="company-confirm-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeConfirmation();
            }
          }}
        >
          {(() => {
            const details = confirmationDetails[confirmation.type];

            return (
              <div
                className="company-confirm-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="company-confirm-title"
              >
                <div className={`company-confirm-icon ${details.className}`}>
                  {details.icon}
                </div>

                <h2 id="company-confirm-title">{details.title}</h2>

                <p>{details.description}</p>

                <div className="company-confirm-company">
                  <Building2 size={17} />
                  <span>{confirmation.company.companyName}</span>
                </div>

                {confirmation.type === "reject" && (
                  <div className="company-rejection-field">
                    <label htmlFor="company-rejection-reason">
                      Rejection Reason
                    </label>

                    <textarea
                      id="company-rejection-reason"
                      className="company-rejection-textarea"
                      placeholder="Explain why this company registration is being rejected..."
                      value={rejectionReason}
                      onChange={(e) => {
                        setRejectionReason(e.target.value);
                        if (error) setError("");
                      }}
                      maxLength={500}
                      rows={4}
                      autoFocus
                    />

                    <span>{rejectionReason.length}/500 characters</span>
                  </div>
                )}

                <div className="company-confirm-actions">
                  <button
                    type="button"
                    className="company-confirm-cancel"
                    onClick={closeConfirmation}
                    disabled={Boolean(actionLoading)}
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    className={`company-confirm-submit ${details.className}`}
                    onClick={handleConfirmAction}
                    disabled={
                      Boolean(actionLoading) ||
                      (confirmation.type === "reject" &&
                        !rejectionReason.trim())
                    }
                  >
                    {actionLoading ? (
                      <>
                        <LoaderCircle size={16} className="refresh-spinning" />
                        Processing...
                      </>
                    ) : (
                      <>
                        {confirmation.type === "approve" ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <AlertTriangle size={16} />
                        )}
                        {details.buttonText}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default Companies;
