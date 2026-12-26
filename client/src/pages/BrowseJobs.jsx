import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";

import {
  Search,
  BriefcaseBusiness,
  MapPin,
  Clock,
  Building2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {getPublishedJobs} from "../services/api";

import "./BrowseJobs.css";

const BrowseJobs = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [workMode, setWorkMode] = useState("");
  const [city, setCity] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPublishedJobs({
        keyword,
        employmentType,
        workMode,
        city,
        page,
        limit: 10,
      });

      setJobs(response.jobs || []);
      setTotalPages(response.totalPages || 1);
      setTotalJobs(response.totalJobs || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load jobs. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, keyword, employmentType, workMode, city]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const resetFilters = () => {
    setKeyword("");
    setEmploymentType("");
    setWorkMode("");
    setCity("");
    setPage(1);
  };

  return (
    <div className="browse-jobs-page">
      <section className="browse-jobs-header">
        <div>
          <p className="browse-jobs-eyebrow">CAREER OPPORTUNITIES</p>

          <h1>Find Your Next Job</h1>

          <p>
            Explore published jobs and discover opportunities that match your
            skills and career goals.
          </p>
        </div>

        <div className="browse-jobs-header-icon">
          <BriefcaseBusiness size={42} />
        </div>
      </section>

      <form className="browse-jobs-search" onSubmit={handleSearch}>
        <div className="browse-search-input">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search job title, company or skills..."
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="browse-filter-input">
          <MapPin size={17} />

          <input
            type="text"
            placeholder="City"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={employmentType}
          onChange={(e) => {
            setEmploymentType(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Employment Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
          <option value="Freelance">Freelance</option>
        </select>

        <select
          value={workMode}
          onChange={(e) => {
            setWorkMode(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Work Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>

        <button
          type="button"
          className="browse-reset-button"
          onClick={resetFilters}
        >
          Reset
        </button>
      </form>

      <section className="browse-jobs-results">
        <div className="browse-jobs-results-heading">
          <div>
            <h2>Available Jobs</h2>
            <p>{totalJobs} published opportunities</p>
          </div>

          <button
            className="browse-refresh-button"
            onClick={fetchJobs}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && <div className="browse-jobs-error">{error}</div>}

        {loading ? (
          <div className="browse-jobs-loading">Loading available jobs...</div>
        ) : jobs.length > 0 ? (
          <>
            <div className="browse-jobs-list">
              {jobs.map((job) => (
                <article className="browse-job-card" key={job._id}>
                  <div className="browse-job-main">
                    <div className="browse-job-icon">
                      <Building2 size={23} />
                    </div>

                    <div className="browse-job-info">
                      <h3>{job.title}</h3>
                      <p className="browse-job-company">{job.company}</p>

                      <div className="browse-job-meta">
                        <span>
                          <MapPin size={14} />
                          {job.location?.city || "Location not specified"}
                        </span>

                        <span>
                          <BriefcaseBusiness size={14} />
                          {job.workMode || "Not specified"}
                        </span>

                        <span>
                          <Clock size={14} />
                          {job.employmentType || "Not specified"}
                        </span>
                      </div>

                      <p className="browse-job-description">
                        {job.description}
                      </p>

                      <div className="browse-job-skills">
                        {(job.skills || []).slice(0, 5).map((skill, index) => (
                          <span key={index}>{skill}</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="browse-job-actions">
                    <button
                      className="browse-job-details-button"
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      View Details
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="browse-jobs-pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </>
        ) : (
          <div className="browse-jobs-empty">
            <BriefcaseBusiness size={40} />

            <h3>No published jobs found</h3>

            <p>
              Try changing your search keyword or filters to find more
              opportunities.
            </p>

            <button onClick={resetFilters}>Clear Filters</button>
          </div>
        )}
      </section>
    </div>
  );
};

export default BrowseJobs;
