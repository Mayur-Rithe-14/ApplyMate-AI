import {useEffect, useState} from "react";
import {FileText, RefreshCw} from "lucide-react";

import {getMyApplications} from "../services/api";

import "./MyApplications.css";

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyApplications();

      setApplications(response.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your applications.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="my-applications-loading">
        <RefreshCw className="spin" size={22} />
        <p>Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="my-applications-page">
      <div className="my-applications-header">
        <div>
          <h1>My Applications</h1>
          <p>Track and manage your job applications.</p>
        </div>

        <button
          className="applications-refresh-btn"
          onClick={fetchApplications}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="applications-error">{error}</div>}

      {!error && applications.length === 0 && (
        <div className="applications-empty">
          <FileText size={42} />
          <h2>No applications yet</h2>
          <p>Jobs you apply for will appear here.</p>
        </div>
      )}

      <div className="applications-list">
        {applications.map((application) => (
          <div className="application-card" key={application._id}>
            <div className="application-card-header">
              <div>
                <h2>{application.job?.title || "Job unavailable"}</h2>

                <p>
                  {application.company?.companyName ||
                    application.job?.company ||
                    "Company unavailable"}
                </p>
              </div>

              <span
                className={`application-status status-${application.status
                  ?.toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                {application.status}
              </span>
            </div>

            <div className="application-card-details">
              <span>
                Applied on:{" "}
                {new Date(application.appliedAt).toLocaleDateString()}
              </span>

              {application.job?.location?.city && (
                <span>Location: {application.job.location.city}</span>
              )}

              {application.resumeSnapshot?.originalName && (
                <span>Resume: {application.resumeSnapshot.originalName}</span>
              )}
            </div>

            {application.feedback && (
              <div className="application-feedback">
                <strong>Company feedback</strong>
                <p>{application.feedback}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyApplications;
