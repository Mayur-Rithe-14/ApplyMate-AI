import {useEffect, useState} from "react";
import {
  Brain,
  Sparkles,
  BriefcaseBusiness,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  MessageSquareText,
  Target,
  Lightbulb,
  ClipboardList,
  Send,
} from "lucide-react";

import {
  getPublishedJobs,
  generateInterviewQuestions,
  evaluateInterviewAnswer,
} from "../services/api";

import "./Interview.css";

const Interview = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState("");
  const [category, setCategory] = useState("mixed");
  const [difficulty, setDifficulty] = useState("medium");

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [evaluations, setEvaluations] = useState({});

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [evaluatingIndex, setEvaluatingIndex] = useState(null);

  const [jobInfo, setJobInfo] = useState(null);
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
  // GENERATE INTERVIEW QUESTIONS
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

      const response = await generateInterviewQuestions(
        selectedJob,
        category,
        difficulty,
      );

      if (
        !Array.isArray(response.questions) ||
        response.questions.length === 0
      ) {
        throw new Error("AI did not return interview questions.");
      }

      setQuestions(response.questions);
      setAnswers({});
      setEvaluations({});
      setJobInfo(response.job);

      setSuccess(
        "Your AI interview questions have been generated successfully.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to generate interview questions. Please try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  // ========================================
  // HANDLE ANSWER CHANGE
  // ========================================

  const handleAnswerChange = (index, value) => {
    setAnswers((previous) => ({
      ...previous,
      [index]: value,
    }));

    // Clear the old evaluation when the answer changes.
    setEvaluations((previous) => {
      const updated = {...previous};
      delete updated[index];
      return updated;
    });
  };

  // ========================================
  // EVALUATE INTERVIEW ANSWER
  // ========================================

  const handleEvaluate = async (index) => {
    const question = questions[index]?.question;
    const answer = answers[index]?.trim();

    if (!answer) {
      setError(`Please write your answer for Question ${index + 1}.`);
      return;
    }

    try {
      setEvaluatingIndex(index);
      setError("");
      setSuccess("");

      const response = await evaluateInterviewAnswer(
        question,
        answer,
        questions[index]?.category || "technical",
      );

      if (!response.evaluation) {
        throw new Error("AI could not evaluate your answer.");
      }

      setEvaluations((previous) => ({
        ...previous,
        [index]: response.evaluation,
      }));

      setSuccess(`Question ${index + 1} has been evaluated successfully.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to evaluate your answer. Please try again.",
      );
    } finally {
      setEvaluatingIndex(null);
    }
  };

  // ========================================
  // HANDLE JOB CHANGE
  // ========================================

  const handleJobChange = (event) => {
    setSelectedJob(event.target.value);
    setQuestions([]);
    setAnswers({});
    setEvaluations({});
    setJobInfo(null);
    setError("");
    setSuccess("");
  };

  // ========================================
  // RATING CLASS
  // ========================================

  const getRatingClass = (rating) => {
    switch (rating) {
      case "Excellent":
        return "excellent";
      case "Good":
        return "good";
      case "Average":
        return "average";
      default:
        return "needs-improvement";
    }
  };

  return (
    <div className="interview-page">
      {/* PAGE HEADER */}

      <div className="interview-header">
        <div>
          <span className="interview-eyebrow">
            <Sparkles size={15} /> AI POWERED CAREER TOOL
          </span>

          <h1>AI Interview Preparation</h1>

          <p>
            Practice job-specific interview questions and get AI-powered
            feedback to improve your answers and interview performance.
          </p>
        </div>

        <div className="interview-header-icon">
          <Brain size={38} />
        </div>
      </div>

      {/* GENERATION SECTION */}

      <div className="interview-form-card">
        <div className="interview-card-heading">
          <div className="interview-heading-icon">
            <Sparkles size={21} />
          </div>

          <div>
            <h2>Prepare for Your Interview</h2>
            <p>Customize your interview practice session.</p>
          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="interview-alert error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* SUCCESS MESSAGE */}

        {success && (
          <div className="interview-alert success">
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        <div className="interview-form-grid">
          {/* JOB SELECTION */}

          <div className="interview-field">
            <label htmlFor="interview-job">Select Job</label>

            <div className="interview-select-wrapper">
              <BriefcaseBusiness size={18} />

              <select
                id="interview-job"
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

            <small>Choose the job you want to prepare for.</small>
          </div>

          {/* QUESTION CATEGORY */}

          <div className="interview-field">
            <label htmlFor="interview-category">Question Category</label>

            <div className="interview-select-wrapper">
              <ClipboardList size={18} />

              <select
                id="interview-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                disabled={generating}
              >
                <option value="mixed">Mixed Questions</option>
                <option value="technical">Technical</option>
                <option value="hr">HR</option>
                <option value="behavioral">Behavioral</option>
                <option value="project">Project Based</option>
              </select>
            </div>

            <small>Select the type of questions you want to practice.</small>
          </div>

          {/* DIFFICULTY */}

          <div className="interview-field">
            <label htmlFor="interview-difficulty">Difficulty Level</label>

            <div className="interview-select-wrapper">
              <Target size={18} />

              <select
                id="interview-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                disabled={generating}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <small>Choose your preferred interview difficulty.</small>
          </div>
        </div>

        {/* INFORMATION TIP */}

        <div className="interview-tip">
          <Lightbulb size={18} />

          <p>
            ApplyMate AI uses your uploaded resume and selected job requirements
            to generate 10 personalized interview questions. Answer each
            question to receive AI feedback and suggestions.
          </p>
        </div>

        {/* GENERATE BUTTON */}

        <button
          type="button"
          className="interview-generate-btn"
          onClick={handleGenerate}
          disabled={generating || loadingJobs || !selectedJob}
        >
          {generating ? (
            <>
              <RefreshCw size={18} className="interview-spin" />
              Generating Questions...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Generate Interview Questions
            </>
          )}
        </button>
      </div>

      {/* GENERATED QUESTIONS */}

      {questions.length > 0 && (
        <div className="interview-questions-section">
          <div className="interview-questions-header">
            <div>
              <span className="interview-eyebrow">
                <Brain size={15} /> YOUR PRACTICE SESSION
              </span>

              <h2>Interview Questions</h2>

              <p>
                {jobInfo
                  ? `${jobInfo.title} at ${jobInfo.company}`
                  : "Practice your generated interview questions."}
              </p>
            </div>

            <button
              type="button"
              className="interview-regenerate-btn"
              onClick={handleGenerate}
              disabled={generating || evaluatingIndex !== null}
            >
              <RefreshCw
                size={16}
                className={generating ? "interview-spin" : ""}
              />
              {generating ? "Generating..." : "Regenerate"}
            </button>
          </div>

          <div className="interview-progress">
            <div>
              <span>Questions evaluated</span>
              <strong>
                {Object.keys(evaluations).length} / {questions.length}
              </strong>
            </div>

            <div className="interview-progress-track">
              <div
                className="interview-progress-fill"
                style={{
                  width: `${
                    (Object.keys(evaluations).length / questions.length) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="interview-question-list">
            {questions.map((item, index) => {
              const evaluation = evaluations[index];
              const isEvaluating = evaluatingIndex === index;

              return (
                <div className="interview-question-card" key={index}>
                  <div className="interview-question-top">
                    <div className="interview-question-number">
                      Q{index + 1}
                    </div>

                    <div className="interview-question-content">
                      <div className="interview-question-meta">
                        <span className="interview-category-badge">
                          {item.category}
                        </span>

                        <span className="interview-difficulty-badge">
                          {item.difficulty}
                        </span>
                      </div>

                      <h3>{item.question}</h3>

                      {item.purpose && (
                        <p className="interview-question-purpose">
                          <Lightbulb size={14} />
                          {item.purpose}
                        </p>
                      )}
                    </div>

                    {evaluation && (
                      <span className="interview-evaluated-label">
                        <CheckCircle size={15} />
                        Evaluated
                      </span>
                    )}
                  </div>

                  {/* ANSWER INPUT */}

                  <div className="interview-answer-section">
                    <label htmlFor={`interview-answer-${index}`}>
                      Your Answer
                    </label>

                    <textarea
                      id={`interview-answer-${index}`}
                      value={answers[index] || ""}
                      onChange={(event) =>
                        handleAnswerChange(index, event.target.value)
                      }
                      placeholder="Write your interview answer here..."
                      rows={5}
                      maxLength={5000}
                      disabled={isEvaluating}
                    />

                    <div className="interview-answer-footer">
                      <small>
                        {(answers[index] || "").length} / 5000 characters
                      </small>

                      <button
                        type="button"
                        className="interview-evaluate-btn"
                        onClick={() => handleEvaluate(index)}
                        disabled={isEvaluating || !answers[index]?.trim()}
                      >
                        {isEvaluating ? (
                          <>
                            <RefreshCw size={16} className="interview-spin" />
                            Evaluating...
                          </>
                        ) : (
                          <>
                            <Send size={16} />
                            Evaluate Answer
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* AI EVALUATION */}

                  {evaluation && (
                    <div className="interview-evaluation">
                      <div className="interview-evaluation-header">
                        <div>
                          <span className="interview-evaluation-eyebrow">
                            <Sparkles size={14} /> AI FEEDBACK
                          </span>

                          <h4>Your Answer Evaluation</h4>
                        </div>

                        <div
                          className={`interview-score ${getRatingClass(
                            evaluation.rating,
                          )}`}
                        >
                          <strong>{evaluation.score}</strong>
                          <small>/ 100</small>
                        </div>
                      </div>

                      <div
                        className={`interview-rating ${getRatingClass(
                          evaluation.rating,
                        )}`}
                      >
                        {evaluation.rating}
                      </div>

                      <div className="interview-feedback-grid">
                        <div className="interview-feedback-box strengths">
                          <h5>
                            <CheckCircle size={16} />
                            Strengths
                          </h5>

                          <ul>
                            {evaluation.strengths?.map((strength, i) => (
                              <li key={i}>{strength}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="interview-feedback-box improvements">
                          <h5>
                            <Target size={16} />
                            Areas to Improve
                          </h5>

                          <ul>
                            {evaluation.improvements?.map((improvement, i) => (
                              <li key={i}>{improvement}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {evaluation.suggestedAnswer && (
                        <div className="interview-suggested-answer">
                          <h5>
                            <MessageSquareText size={16} />
                            Suggested Answer
                          </h5>

                          <p>{evaluation.suggestedAnswer}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Interview;
