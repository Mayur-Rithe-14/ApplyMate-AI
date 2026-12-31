import {useEffect, useState} from "react";
import {
  FileText,
  Sparkles,
  Copy,
  Download,
  RefreshCw,
  BriefcaseBusiness,
  CheckCircle,
  AlertCircle,
  WandSparkles,
} from "lucide-react";

import {getPublishedJobs, generateCoverLetter} from "../services/api";
import "./CoverLetter.css";

const CoverLetter = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [tone, setTone] = useState("professional");
  const [coverLetter, setCoverLetter] = useState("");
  const [jobInfo, setJobInfo] = useState(null);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // LOAD PUBLISHED JOBS
  // ========================================

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const response = await getPublishedJobs({limit: 100});

        const jobList = Array.isArray(response)
          ? response
          : response.jobs || response.data || [];

        setJobs(jobList);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load published jobs.",
        );
      } finally {
        setLoadingJobs(false);
      }
    };

    loadJobs();
  }, []);

  // ========================================
  // GENERATE / REGENERATE COVER LETTER
  // ========================================

  const handleGenerate = async () => {
    if (!selectedJob) {
      setError("Please select a job first.");
      return;
    }

    try {
      setGenerating(true);
      setError("");
      setSuccess("");

      const response = await generateCoverLetter(selectedJob, tone);

      if (!response.coverLetter) {
        throw new Error("AI did not return a cover letter.");
      }

      setCoverLetter(response.coverLetter);
      setJobInfo(response.job);

      setSuccess("Your AI cover letter has been generated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to generate cover letter. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  // ========================================
  // COPY COVER LETTER
  // ========================================

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coverLetter);
      setSuccess("Cover letter copied to clipboard.");
      setError("");
    } catch {
      setError("Unable to copy. Please copy the text manually.");
    }
  };

  // ========================================
  // DOWNLOAD COVER LETTER
  // ========================================

  const handleDownload = () => {
    if (!coverLetter) return;

    const blob = new Blob([coverLetter], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `ApplyMate-Cover-Letter-${jobInfo?.title || "Draft"}.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ========================================
  // HANDLE JOB CHANGE
  // ========================================

  const handleJobChange = (event) => {
    setSelectedJob(event.target.value);
    setCoverLetter("");
    setJobInfo(null);
    setError("");
    setSuccess("");
  };

  return (
    <div className="cover-letter-page">
      {/* PAGE HEADER */}

      <div className="cover-letter-header">
        <div>
          <span className="cover-letter-eyebrow">
            <Sparkles size={15} /> AI POWERED CAREER TOOL
          </span>

          <h1>AI Cover Letter Generator</h1>

          <p>
            Create personalized, professional cover letters tailored to your
            resume and the job you're applying for.
          </p>
        </div>

        <div className="cover-letter-header-icon">
          <FileText size={38} />
        </div>
      </div>

      <div className="cover-letter-layout">
        {/* GENERATION FORM */}

        <div className="cover-letter-form-card">
          <div className="cover-letter-card-heading">
            <div className="cover-letter-heading-icon">
              <WandSparkles size={21} />
            </div>

            <div>
              <h2>Generate Your Letter</h2>
              <p>Customize your AI-generated cover letter.</p>
            </div>
          </div>

          {/* ERROR MESSAGE */}

          {error && (
            <div className="cover-letter-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* SUCCESS MESSAGE */}

          {success && (
            <div className="cover-letter-alert success">
              <CheckCircle size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* JOB SELECTION */}

          <div className="cover-letter-field">
            <label htmlFor="cover-letter-job">Select Job</label>

            <div className="cover-letter-select-wrapper">
              <BriefcaseBusiness size={18} />

              <select
                id="cover-letter-job"
                value={selectedJob}
                onChange={handleJobChange}
                disabled={loadingJobs || generating}
              >
                <option value="">
                  {loadingJobs ? "Loading jobs..." : "Choose a job"}
                </option>

                {jobs.map((job) => (
                  <option key={job._id || job.id} value={job._id || job.id}>
                    {job.title} - {job.company}
                  </option>
                ))}
              </select>
            </div>

            <small>Choose the published job you want to apply for.</small>
          </div>

          {/* WRITING TONE */}

          <div className="cover-letter-field">
            <label>Writing Tone</label>

            <div className="cover-letter-tone-options">
              {[
                {
                  value: "professional",
                  title: "Professional",
                  description: "Formal and polished",
                },
                {
                  value: "confident",
                  title: "Confident",
                  description: "Strong and direct",
                },
                {
                  value: "enthusiastic",
                  title: "Enthusiastic",
                  description: "Positive and energetic",
                },
              ].map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`cover-letter-tone ${
                    tone === option.value ? "active" : ""
                  }`}
                  onClick={() => setTone(option.value)}
                  disabled={generating}
                >
                  <span>{option.title}</span>
                  <small>{option.description}</small>
                </button>
              ))}
            </div>
          </div>

          {/* INFORMATION TIP */}

          <div className="cover-letter-tip">
            <Sparkles size={18} />

            <p>
              ApplyMate AI analyzes your uploaded resume and selected job
              requirements to create a personalized cover letter.
            </p>
          </div>

          {/* GENERATE BUTTON */}

          <button
            type="button"
            className="cover-letter-generate-btn"
            onClick={handleGenerate}
            disabled={generating || loadingJobs || !selectedJob}
          >
            {generating ? (
              <>
                <RefreshCw size={18} className="cover-letter-spin" />
                Generating Cover Letter...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate Cover Letter
              </>
            )}
          </button>
        </div>

        {/* COVER LETTER PREVIEW */}

        <div className="cover-letter-preview-card">
          <div className="cover-letter-preview-header">
            <div>
              <h2>Cover Letter Preview</h2>

              <p>
                {jobInfo
                  ? `${jobInfo.title} at ${jobInfo.company}`
                  : "Your generated letter will appear here."}
              </p>
            </div>

            {coverLetter && (
              <div className="cover-letter-preview-status">
                <CheckCircle size={15} />
                Generated
              </div>
            )}
          </div>

          {coverLetter ? (
            <>
              <div className="cover-letter-document">{coverLetter}</div>

              {/* PREVIEW ACTIONS */}

              <div className="cover-letter-actions">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={generating}
                >
                  <Copy size={17} />
                  Copy Letter
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={generating}
                >
                  <Download size={17} />
                  Download .txt
                </button>

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                >
                  <RefreshCw
                    size={17}
                    className={generating ? "cover-letter-spin" : ""}
                  />

                  {generating ? "Regenerating..." : "Regenerate"}
                </button>
              </div>
            </>
          ) : (
            <div className="cover-letter-empty">
              <div className="cover-letter-empty-icon">
                <FileText size={35} />
              </div>

              <h3>No Cover Letter Yet</h3>

              <p>
                Select a job, choose your preferred writing tone, and click
                Generate Cover Letter to create your personalized letter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetter;
