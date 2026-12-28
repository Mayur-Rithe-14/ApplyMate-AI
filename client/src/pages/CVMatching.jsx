import {useEffect, useState} from "react";
import {
  Search,
  MapPin,
  UploadCloud,
  FileText,
  BriefcaseBusiness,
  Bookmark,
  Clock3,
  CheckCircle2,
  SlidersHorizontal,
  X,
  Sparkles,
  ExternalLink,
} from "lucide-react";

import api, {getPublishedJobs, analyzeResumeWithAI} from "../services/api";

// Format salary received from the backend
const formatSalary = (salary) => {
  if (!salary || (salary.min == null && salary.max == null)) {
    return "Salary not specified";
  }

  const currency = salary.currency || "INR";

  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });

  if (salary.min != null && salary.max != null) {
    return `${formatter.format(salary.min)} – ${formatter.format(salary.max)}`;
  }

  if (salary.min != null) {
    return `From ${formatter.format(salary.min)}`;
  }

  return `Up to ${formatter.format(salary.max)}`;
};

// Convert backend job data into dashboard format
const mapJobData = (job) => ({
  id: job._id,
  title: job.title || "Untitled Job",
  company: job.company || "Company not specified",

  location:
    [job.location?.city, job.location?.state, job.location?.country]
      .filter(Boolean)
      .join(", ") || "Location not specified",

  salary: formatSalary(job.salary),
  salaryPeriod: job.salary?.period || "",

  type: job.employmentType || "Not specified",
  mode: job.workMode || "Not specified",
  industry: job.industry || "Not specified",

  logo: job.companyLogo || job.company?.charAt(0)?.toUpperCase() || "C",

  skills: job.skills || [],
  description: job.description || "No description available.",
  responsibilities: job.responsibilities || [],
  requirements: job.requirements || [],

  applicationUrl: job.applicationUrl || "",
  createdAt: job.createdAt,
});

const CVMatching = () => {
  // Search inputs
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  // Applied search values
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedLocation, setAppliedLocation] = useState("");

  // Filters
  const [jobType, setJobType] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [workMode, setWorkMode] = useState("All");

  // Jobs
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [totalJobs, setTotalJobs] = useState(0);

  // Job matching results
  const [matchResults, setMatchResults] = useState({});
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [matchingError, setMatchingError] = useState("");

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Resume information
  const [savedJobs, setSavedJobs] = useState([]);
  const [resume, setResume] = useState(null);
  const [resumeDetails, setResumeDetails] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeMessage, setResumeMessage] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [showTips, setShowTips] = useState(true);

  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);
  const [aiAnalysisError, setAiAnalysisError] = useState("");

  // Clear previous AI results when the selected job or resume changes
  useEffect(() => {
    setAiAnalysis(null);
    setAiAnalysisError("");
  }, [selectedJob?.id, resumeDetails?.parsedAt]);

  // Get match percentage for a particular job
  const getMatchPercentage = (jobId) => {
    return matchResults[jobId]?.matchPercentage ?? null;
  };

  // Sort jobs from highest to lowest matching percentage
  const sortedJobs = [...jobs].sort((a, b) => {
    const scoreA = getMatchPercentage(a.id);
    const scoreB = getMatchPercentage(b.id);

    if (scoreA === null && scoreB === null) return 0;
    if (scoreA === null) return 1;
    if (scoreB === null) return -1;

    return scoreB - scoreA;
  });

  // Fetch published jobs
  useEffect(() => {
    let isActive = true;

    const fetchJobs = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {};

        if (appliedSearch) params.keyword = appliedSearch;
        if (appliedLocation) params.city = appliedLocation;
        if (jobType !== "All") params.employmentType = jobType;
        if (industry !== "All") params.industry = industry;
        if (workMode !== "All") params.workMode = workMode;

        const data = await getPublishedJobs(params);

        if (!isActive) return;

        const mappedJobs = (data.jobs || []).map(mapJobData);

        setJobs(mappedJobs);
        setTotalJobs(data.totalJobs ?? mappedJobs.length);

        setSelectedJob((previous) => {
          return (
            mappedJobs.find((job) => job.id === previous?.id) ||
            mappedJobs[0] ||
            null
          );
        });
      } catch (err) {
        if (!isActive) return;

        setJobs([]);
        setSelectedJob(null);
        setTotalJobs(0);

        setError(
          err.response?.data?.message ||
            "Unable to load jobs. Please try again.",
        );
      } finally {
        if (isActive) setLoading(false);
      }
    };

    fetchJobs();

    return () => {
      isActive = false;
    };
  }, [appliedSearch, appliedLocation, jobType, industry, workMode, retryCount]);

  // Search button handler
  const handleSearch = () => {
    setAppliedSearch(search.trim());
    setAppliedLocation(location.trim());
  };

  // Load previously uploaded resume
  useEffect(() => {
    let isActive = true;

    const fetchMyResume = async () => {
      try {
        const response = await api.get("/resumes/me");

        if (!isActive) return;

        setResumeDetails(response.data.resume || null);
      } catch (err) {
        if (err.response?.status !== 404) {
          console.error("Unable to load saved resume:", err);
        }
      }
    };

    fetchMyResume();

    return () => {
      isActive = false;
    };
  }, []);

  // Fetch job matching results
  useEffect(() => {
    let isActive = true;

    const fetchMatches = async () => {
      if (!resumeDetails) {
        setMatchResults({});
        setMatchingError("");
        setMatchingLoading(false);
        return;
      }

      try {
        setMatchingLoading(true);
        setMatchingError("");

        const response = await api.get("/matching");

        if (!isActive) return;

        const results = {};

        response.data.matches.forEach((item) => {
          results[item.job._id] = item.matching;
        });

        setMatchResults(results);
      } catch (err) {
        if (!isActive) return;

        setMatchResults({});

        setMatchingError(
          err.response?.data?.message || "Unable to calculate job matches.",
        );
      } finally {
        if (isActive) setMatchingLoading(false);
      }
    };

    fetchMatches();

    return () => {
      isActive = false;
    };
  }, [resumeDetails]);

  // Upload resume
  const handleResumeUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setResumeError("Please upload a PDF or DOCX file.");
      setResumeMessage("");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setResumeError("File size must be 5 MB or less.");
      setResumeMessage("");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
      setUploadingResume(true);
      setResumeError("");
      setResumeMessage("");

      const response = await api.post("/resumes", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResume(file);
      setMatchResults({});
      setResumeDetails(response.data.resume || null);

      setResumeMessage(
        response.data.message || "Resume uploaded successfully.",
      );
    } catch (err) {
      setResumeError(
        err.response?.data?.message ||
          "Unable to upload resume. Please try again.",
      );
    } finally {
      setUploadingResume(false);
      event.target.value = "";
    }
  };

  // Save or unsave a job
  const toggleSavedJob = (jobId) => {
    setSavedJobs((previous) =>
      previous.includes(jobId)
        ? previous.filter((id) => id !== jobId)
        : [...previous, jobId],
    );
  };

  // Reset search and filters
  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setAppliedSearch("");
    setAppliedLocation("");
    setJobType("All");
    setIndustry("All");
    setWorkMode("All");
  };

  // Open application link
  const handleApplyJob = () => {
    if (!selectedJob?.applicationUrl) {
      alert("An application link is not available for this job yet.");
      return;
    }

    window.open(selectedJob.applicationUrl, "_blank", "noopener,noreferrer");
  };

  const handleAIAnalysis = async () => {
    if (!selectedJob?.id) {
      setAiAnalysisError("Please select a job first.");
      return;
    }

    if (!resumeDetails) {
      setAiAnalysisError("Please upload your resume first.");
      return;
    }

    try {
      setAiAnalysisLoading(true);
      setAiAnalysisError("");
      setAiAnalysis(null);

      const response = await analyzeResumeWithAI(selectedJob.id);

      setAiAnalysis(response.analysis);
    } catch (error) {
      setAiAnalysisError(
        error.response?.data?.message ||
          "Unable to analyze your resume. Please try again.",
      );
    } finally {
      setAiAnalysisLoading(false);
    }
  };

  return (
    <section className="matching-page">
      {/* Tips Banner */}
      {showTips && (
        <div className="tips-banner">
          <div className="tips-content">
            <Sparkles size={17} />
            <span>
              Upload your resume to discover jobs that match your skills.
            </span>
            <strong>Start with AI CV Matching!</strong>
          </div>

          <button
            className="banner-close"
            onClick={() => setShowTips(false)}
            aria-label="Close tips"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <span className="eyebrow">CAREER INTELLIGENCE</span>
          <h1>AI CV Matching</h1>
          <p>Discover opportunities that match your professional profile.</p>
        </div>

        <div className="job-count">
          <BriefcaseBusiness size={17} />
          <span>{totalJobs} Jobs Found</span>
        </div>
      </div>

      {/* Search Section */}
      <div className="search-panel">
        <div className="search-field">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search job by title or company"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
        </div>

        <div className="search-field">
          <MapPin size={19} />
          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
        </div>

        <button className="primary-button search-button" onClick={handleSearch}>
          Search
        </button>
      </div>

      {/* Filters */}
      <div className="filters-panel">
        <div className="filter-title">
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </div>

        <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
          <option value="All">All Job Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Internship">Internship</option>
          <option value="Contract">Contract</option>
        </select>

        <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
          <option value="All">All Industries</option>
          <option value="Technology">Technology</option>
        </select>

        <select value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
          <option value="All">All Work Modes</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="Onsite">Onsite</option>
        </select>

        <button className="reset-button" onClick={resetFilters}>
          Reset filters
        </button>
      </div>

      {/* Main Three Column Layout */}
      <div className="matching-grid">
        {/* LEFT: Resume Upload */}
        <aside className="panel resume-panel">
          <div className="panel-heading">
            <div>
              <h2>Upload Your CV</h2>
              <p>Your professional profile</p>
            </div>
            <FileText size={20} />
          </div>

          <label className="resume-preview">
            <div className="resume-placeholder">
              <FileText size={48} />

              <h3>
                {resume?.name || resumeDetails?.originalName || "Your Resume"}
              </h3>

              <p>
                {resumeDetails?.originalName
                  ? "Resume uploaded and processed"
                  : resume
                    ? "Resume uploaded successfully"
                    : "Upload your CV to start resume analysis"}
              </p>

              {(resume || resumeDetails) && (
                <CheckCircle2 size={23} className="resume-success" />
              )}
            </div>
          </label>

          <label className="upload-button">
            <UploadCloud size={18} />

            {uploadingResume
              ? "Uploading..."
              : resumeDetails || resume
                ? "Change Resume"
                : "Upload CV"}

            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleResumeUpload}
              disabled={uploadingResume}
              hidden
            />
          </label>

          <p className="upload-note">Supported formats: PDF, DOCX · Max 5 MB</p>

          {uploadingResume && (
            <p className="upload-note">
              Uploading and extracting resume text...
            </p>
          )}

          {resumeMessage && (
            <p className="upload-note" role="status">
              {resumeMessage}
            </p>
          )}

          {resumeError && (
            <p className="upload-note" role="alert">
              {resumeError}
            </p>
          )}

          {resumeDetails?.skills?.length > 0 && (
            <div className="required-skills">
              <h3>Extracted Skills</h3>

              {resumeDetails.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          )}

          <div className="resume-progress">
            <div className="progress-heading">
              <span>Resume status</span>

              <span>
                {uploadingResume
                  ? "Uploading"
                  : resumeDetails
                    ? "Uploaded"
                    : "Not uploaded"}
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: resumeDetails ? "100%" : "0%",
                }}
              />
            </div>
          </div>

          <div className="resume-tip">
            <Sparkles size={18} />

            <p>
              <strong>Pro Tip</strong>
              <br />
              Keep your skills and experience updated for better job matches.
            </p>
          </div>
        </aside>

        {/* CENTER: Job Listings */}
        <section className="jobs-section">
          <div className="jobs-heading">
            <div>
              <h2>Related Jobs</h2>
              <p>Published opportunities</p>
            </div>

            <span className="results-count">
              {loading ? "Loading..." : `${jobs.length} results`}
            </span>
          </div>

          <div className="job-list">
            {loading ? (
              <div className="empty-state">
                <BriefcaseBusiness size={35} />
                <h3>Loading jobs...</h3>
                <p>Please wait while we fetch published jobs.</p>
              </div>
            ) : error ? (
              <div className="empty-state">
                <X size={35} />
                <h3>Unable to load jobs</h3>
                <p>{error}</p>

                <button
                  className="text-button"
                  onClick={() => setRetryCount((count) => count + 1)}
                >
                  Try again
                </button>
              </div>
            ) : sortedJobs.length > 0 ? (
              sortedJobs.map((job) => (
                <article
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={
                    selectedJob?.id === job.id
                      ? "job-card selected"
                      : "job-card"
                  }
                >
                  <div className="job-card-top">
                    <div className="company-logo">{job.logo}</div>

                    <div className="job-card-title">
                      <h3>{job.title}</h3>
                      <p>
                        {job.company} · {job.location}
                      </p>
                    </div>

                    <button
                      className={
                        savedJobs.includes(job.id)
                          ? "save-button saved"
                          : "save-button"
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSavedJob(job.id);
                      }}
                      aria-label={
                        savedJobs.includes(job.id) ? "Unsave job" : "Save job"
                      }
                    >
                      <Bookmark size={18} />
                    </button>
                  </div>

                  <div className="job-salary">
                    {job.salary}
                    {job.salaryPeriod && <span> / {job.salaryPeriod}</span>}
                  </div>

                  <p className="job-description">{job.description}</p>

                  <div className="job-tags">
                    <span>{job.type}</span>
                    <span>{job.mode}</span>
                  </div>

                  <div className="job-card-bottom">
                    <span className="match-label">
                      <Sparkles size={13} />

                      {matchingLoading
                        ? "Calculating match..."
                        : getMatchPercentage(job.id) !== null
                          ? `${getMatchPercentage(job.id)}% Match`
                          : resumeDetails
                            ? "Match unavailable"
                            : "Upload resume to match"}
                    </span>

                    <span>
                      <Clock3 size={13} />
                      Published job
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <Search size={35} />
                <h3>No jobs found</h3>
                <p>Try changing your search or filters.</p>

                <button className="text-button" onClick={resetFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Job Details */}
        <aside className="panel job-details-panel">
          {selectedJob && !loading ? (
            <>
              <div className="details-banner">
                <Sparkles size={28} />
                <span>AI Job Insights</span>
              </div>

              <div className="details-content">
                <div className="details-company">
                  <div className="company-logo large">{selectedJob.logo}</div>

                  <span className="trusted-label">
                    <CheckCircle2 size={13} />
                    Published
                  </span>
                </div>

                <h2>{selectedJob.title}</h2>

                <p className="company-details">
                  {selectedJob.company} · {selectedJob.location}
                </p>

                <div className="details-salary">
                  {selectedJob.salary}
                  {selectedJob.salaryPeriod && (
                    <span> / {selectedJob.salaryPeriod}</span>
                  )}
                </div>

                <div className="job-tags details-tags">
                  <span>{selectedJob.type}</span>
                  <span>{selectedJob.mode}</span>
                  <span>{selectedJob.industry}</span>
                </div>

                <div className="details-actions">
                  <button className="primary-button" onClick={handleApplyJob}>
                    Apply Job <ExternalLink size={15} />
                  </button>

                  <button
                    className="outline-button"
                    onClick={() => toggleSavedJob(selectedJob.id)}
                    aria-label="Save selected job"
                  >
                    <Bookmark size={17} />
                  </button>
                </div>

                <div className="details-divider" />

                {/* CV Matching Result */}
                <div className="match-result-heading">
                  <div>
                    <h3>CV Matching Result</h3>

                    <p>
                      {matchingLoading
                        ? "Calculating compatibility..."
                        : matchingError
                          ? matchingError
                          : resumeDetails
                            ? "Your resume compatibility with this job."
                            : "Upload your resume to calculate compatibility."}
                    </p>
                  </div>
                </div>

                {/* Circular Matching Score */}
                {!matchingLoading && matchResults[selectedJob.id] && (
                  <>
                    <div className="match-score">
                      <div
                        className="score-circle"
                        style={{
                          "--score": getMatchPercentage(selectedJob.id) ?? 0,
                        }}
                      >
                        <div className="score-circle-inner">
                          <span>{getMatchPercentage(selectedJob.id)}%</span>
                          <small>Match Score</small>
                        </div>
                      </div>
                    </div>

                    {/* Matching Summary */}
                    <div className="match-summary">
                      <div className="match-summary-item">
                        <span>Matched Skills</span>
                        <strong>
                          {matchResults[selectedJob.id].matchedSkills.length}
                        </strong>
                      </div>

                      <div className="match-summary-item">
                        <span>Missing Skills</span>
                        <strong>
                          {matchResults[selectedJob.id].missingSkills.length}
                        </strong>
                      </div>
                    </div>

                    {/* Matched Skills */}
                    <div className="required-skills">
                      <h3>
                        <CheckCircle2 size={15} />
                        Matched Skills
                      </h3>

                      {matchResults[selectedJob.id].matchedSkills.length > 0 ? (
                        matchResults[selectedJob.id].matchedSkills.map(
                          (skill) => (
                            <span className="matched-skill" key={skill}>
                              {skill}
                            </span>
                          ),
                        )
                      ) : (
                        <p>No matching skills found.</p>
                      )}
                    </div>

                    {/* Missing Skills */}
                    <div className="required-skills">
                      <h3>
                        <X size={15} />
                        Missing Skills
                      </h3>

                      {matchResults[selectedJob.id].missingSkills.length > 0 ? (
                        matchResults[selectedJob.id].missingSkills.map(
                          (skill) => (
                            <span className="missing-skill" key={skill}>
                              {skill}
                            </span>
                          ),
                        )
                      ) : (
                        <p>No missing skills. Great match!</p>
                      )}
                    </div>
                  </>
                )}

                {matchingLoading && (
                  <div className="match-loading">
                    Calculating your job compatibility...
                  </div>
                )}

                {!matchingLoading && !resumeDetails && (
                  <div className="match-loading">
                    Upload your resume to see your matching score.
                  </div>
                )}

                {!matchingLoading && resumeDetails && matchingError && (
                  <div className="match-loading" role="alert">
                    {matchingError}
                  </div>
                )}

                {!matchingLoading &&
                  resumeDetails &&
                  !matchingError &&
                  !matchResults[selectedJob.id] && (
                    <div className="match-loading">
                      No matching result is available for this job.
                    </div>
                  )}

                {/* ========================================
                    GROQ AI RESUME ANALYSIS
                ======================================== */}
                <div className="ai-analysis-section">
                  <div className="details-divider" />

                  <div className="ai-analysis-heading">
                    <h3>
                      <Sparkles size={18} />
                      AI Resume Analysis
                    </h3>
                    <p>
                      Get an intelligent evaluation of your resume against this
                      job.
                    </p>
                  </div>

                  <button
                    className="primary-button ai-analyze-button"
                    onClick={handleAIAnalysis}
                    disabled={!resumeDetails || aiAnalysisLoading}
                  >
                    <Sparkles size={17} />
                    {aiAnalysisLoading
                      ? "Analyzing Your Resume..."
                      : aiAnalysis
                        ? "Analyze Again"
                        : "Analyze with AI"}
                  </button>

                  {!resumeDetails && (
                    <p className="ai-analysis-message">
                      Upload your resume first to use AI analysis.
                    </p>
                  )}

                  {aiAnalysisError && (
                    <div className="ai-analysis-error" role="alert">
                      {aiAnalysisError}
                    </div>
                  )}

                  {aiAnalysisLoading && (
                    <div className="ai-analysis-message">
                      <Sparkles size={18} />
                      AI is reviewing your resume and comparing it with the job
                      requirements. Please wait...
                    </div>
                  )}

                  {aiAnalysis && (
                    <div className="ai-analysis-results">
                      <div className="ai-score-card">
                        <div className="ai-score-number">
                          {aiAnalysis.matchScore}%
                        </div>
                        <div>
                          <strong>{aiAnalysis.matchLevel} Match</strong>
                          <p>AI Match Score</p>
                        </div>
                      </div>

                      <div className="ai-result-block">
                        <h4>AI Assessment</h4>
                        <p>{aiAnalysis.summary}</p>
                      </div>

                      <div className="ai-result-block">
                        <h4>Candidate Strengths</h4>
                        {aiAnalysis.strengths?.length > 0 ? (
                          <ul>
                            {aiAnalysis.strengths.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>No specific strengths identified.</p>
                        )}
                      </div>

                      <div className="ai-result-block">
                        <h4>Matching Skills</h4>
                        <div className="ai-skill-list">
                          {aiAnalysis.matchingSkills?.length > 0 ? (
                            aiAnalysis.matchingSkills.map((skill, index) => (
                              <span className="matched-skill" key={index}>
                                {skill}
                              </span>
                            ))
                          ) : (
                            <p>No matching skills identified.</p>
                          )}
                        </div>
                      </div>

                      <div className="ai-result-block">
                        <h4>Skills to Improve</h4>
                        <div className="ai-skill-list">
                          {aiAnalysis.missingSkills?.length > 0 ? (
                            aiAnalysis.missingSkills.map((skill, index) => (
                              <span className="missing-skill" key={index}>
                                {skill}
                              </span>
                            ))
                          ) : (
                            <p>No major missing skills identified.</p>
                          )}
                        </div>
                      </div>

                      <div className="ai-result-block">
                        <h4>Experience Analysis</h4>
                        <p>{aiAnalysis.experienceAnalysis}</p>
                      </div>

                      <div className="ai-result-block">
                        <h4>Improvement Suggestions</h4>
                        {aiAnalysis.improvementSuggestions?.length > 0 ? (
                          <ul>
                            {aiAnalysis.improvementSuggestions.map(
                              (item, index) => (
                                <li key={index}>{item}</li>
                              ),
                            )}
                          </ul>
                        ) : (
                          <p>No suggestions available.</p>
                        )}
                      </div>

                      <div className="ai-result-block">
                        <h4>Interview Preparation</h4>
                        {aiAnalysis.interviewPreparation?.length > 0 ? (
                          <ul>
                            {aiAnalysis.interviewPreparation.map(
                              (item, index) => (
                                <li key={index}>{item}</li>
                              ),
                            )}
                          </ul>
                        ) : (
                          <p>No interview questions available.</p>
                        )}
                      </div>

                      <p className="ai-analysis-disclaimer">
                        AI-generated assessment for guidance only. This score
                        does not represent your probability of getting hired.
                      </p>
                    </div>
                  )}
                </div>

                <div className="details-divider" />

                {/* Job Description */}
                <h3 className="description-heading">Job Description</h3>

                <p className="full-description">{selectedJob.description}</p>

                {/* Responsibilities */}
                {selectedJob.responsibilities.length > 0 && (
                  <>
                    <h3 className="description-heading">Responsibilities</h3>

                    <ul>
                      {selectedJob.responsibilities.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {/* Requirements */}
                {selectedJob.requirements.length > 0 && (
                  <>
                    <h3 className="description-heading">Requirements</h3>

                    <ul>
                      {selectedJob.requirements.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {/* Required Skills */}
                <h3 className="description-heading">Required Skills</h3>

                <div className="required-skills">
                  {selectedJob.skills.length > 0 ? (
                    selectedJob.skills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))
                  ) : (
                    <p>No specific skills listed.</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <BriefcaseBusiness size={35} />
              <p>
                {loading
                  ? "Loading job details..."
                  : "Select a job to see details."}
              </p>
            </div>
          )}
        </aside>
      </div>

      <p className="demo-disclaimer">
        Job listings and resume uploads are connected to the ApplyMate backend.
        Job compatibility is currently calculated using resume and job skills.
      </p>
    </section>
  );
};

export default CVMatching;
