import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";

import {
  BriefcaseBusiness,
  FileText,
  Target,
  TrendingUp,
  ArrowRight,
  MapPin,
  Sparkles,
  UploadCloud,
} from "lucide-react";

import api, {getPublishedJobs} from "../services/api";
import {useAuth} from "../context/AuthContext";

const Dashboard = () => {
  const navigate = useNavigate();
  const {user} = useAuth();

  const [jobs, setJobs] = useState([]);
  const [resume, setResume] = useState(null);
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const results = await Promise.allSettled([
          getPublishedJobs(),
          api.get("/resumes/me"),
          api.get("/matching"),
        ]);

        if (results[0].status === "fulfilled") {
          setJobs(results[0].value.jobs || []);
        }

        if (results[1].status === "fulfilled") {
          setResume(results[1].value.data.resume || null);
        }

        if (results[2].status === "fulfilled") {
          setMatches(results[2].value.data.matches || []);
        }
      } catch (err) {
        setError("Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const bestMatch =
    matches.length > 0
      ? Math.max(...matches.map((item) => item.matching?.matchPercentage || 0))
      : 0;

  const recommendedJobs = [...matches]
    .sort(
      (a, b) =>
        (b.matching?.matchPercentage || 0) - (a.matching?.matchPercentage || 0),
    )
    .slice(0, 4);

  const stats = [
    {
      title: "Available Jobs",
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: "blue",
    },
    {
      title: "Resume Status",
      value: resume ? "Uploaded" : "Not Uploaded",
      icon: FileText,
      color: "green",
    },
    {
      title: "Matched Jobs",
      value: matches.length,
      icon: Target,
      color: "purple",
    },
    {
      title: "Best Match",
      value: `${bestMatch}%`,
      icon: TrendingUp,
      color: "orange",
    },
  ];

  if (loading) {
    return <div className="dashboard-loading">Loading your dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <div>
          <p className="eyebrow">JOB SEEKER DASHBOARD</p>

          <h1>Welcome back, {user?.name || "User"}!</h1>

          <p>
            Track your job opportunities and discover jobs that match your
            skills.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/matching")}
        >
          <Sparkles size={17} />
          Find Matching Jobs
        </button>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      {/* Statistics */}
      <div className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="dashboard-stat-card" key={stat.title}>
              <div className={`dashboard-stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resume Section */}
      <div className="dashboard-resume panel">
        <div className="dashboard-resume-info">
          <div className="dashboard-section-icon">
            <FileText size={24} />
          </div>

          <div>
            <h3>Your Resume</h3>

            <p>
              {resume
                ? `Uploaded: ${resume.originalName}`
                : "Upload your resume to discover matching jobs."}
            </p>
          </div>
        </div>

        <button
          className="outline-button"
          onClick={() => navigate("/matching")}
        >
          {resume ? "View Resume" : "Upload Resume"}
          <UploadCloud size={17} />
        </button>
      </div>

      {/* Recommended Jobs */}
      <div className="dashboard-jobs-section">
        <div className="dashboard-section-heading">
          <div>
            <h2>Recommended Jobs</h2>
            <p>Jobs ranked according to your resume skills.</p>
          </div>

          <button
            className="dashboard-view-all"
            onClick={() => navigate("/matching")}
          >
            View All <ArrowRight size={16} />
          </button>
        </div>

        {recommendedJobs.length > 0 ? (
          <div className="dashboard-job-list">
            {recommendedJobs.map((item) => {
              const job = item.job;
              const matching = item.matching;

              return (
                <div className="dashboard-job-card panel" key={job._id}>
                  <div className="dashboard-job-main">
                    <div className="dashboard-job-icon">
                      <BriefcaseBusiness size={22} />
                    </div>

                    <div>
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>

                      <div className="dashboard-job-meta">
                        <span>
                          <MapPin size={14} />
                          {job.location?.city || "Location not specified"}
                        </span>

                        <span>{job.workMode}</span>

                        <span>{job.employmentType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="dashboard-match">
                    <strong>{matching?.matchPercentage || 0}%</strong>
                    <span>Match</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="dashboard-empty panel">
            <BriefcaseBusiness size={35} />

            <h3>No matching jobs yet</h3>

            <p>
              Upload your resume and check again when matching jobs are
              available.
            </p>

            <button
              className="primary-button"
              onClick={() => navigate("/matching")}
            >
              Explore Jobs
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
