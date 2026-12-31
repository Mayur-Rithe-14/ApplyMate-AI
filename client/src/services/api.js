import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ========================================
// PUBLIC JOB APIs
// ========================================

export const getPublishedJobs = async (params = {}) => {
  const response = await api.get("/jobs", {params});
  return response.data;
};

export const getJobById = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

// ========================================
// COMPANY JOB APIs
// ========================================

export const getMyCompanyJobs = async () => {
  const response = await api.get("/company/jobs");
  return response.data;
};

export const getMyCompanyJobById = async (jobId) => {
  const response = await api.get(`/company/jobs/${jobId}`);
  return response.data;
};

export const createCompanyJob = async (jobData) => {
  const response = await api.post("/company/jobs", jobData);
  return response.data;
};

export const updateCompanyJob = async (jobId, jobData) => {
  const response = await api.put(`/company/jobs/${jobId}`, jobData);
  return response.data;
};

export const deleteCompanyJob = async (jobId) => {
  const response = await api.delete(`/company/jobs/${jobId}`);
  return response.data;
};

// ========================================
// ADMIN COMPANY APIs
// ========================================

// Get all registered companies
export const getAllCompanies = async () => {
  const response = await api.get("/admin/companies");
  return response.data;
};

// Get details of a single company
export const getSingleCompany = async (companyId) => {
  const response = await api.get(`/admin/companies/${companyId}`);
  return response.data;
};

// Approve a company
export const approveCompany = async (companyId) => {
  const response = await api.patch(`/admin/companies/${companyId}/approve`);
  return response.data;
};

// Reject a company
export const rejectCompany = async (companyId, rejectionReason) => {
  const response = await api.patch(`/admin/companies/${companyId}/reject`, {
    rejectionReason,
  });
  return response.data;
};

// =========================
// ADMIN JOB APIs
// =========================

export const getAllAdminJobs = async () => {
  const response = await api.get("/admin/jobs");
  return response.data;
};

export const getPendingAdminJobs = async () => {
  const response = await api.get("/admin/jobs/pending");
  return response.data;
};

export const getAdminJobById = async (jobId) => {
  const response = await api.get(`/admin/jobs/${jobId}`);
  return response.data;
};

export const approveAdminJob = async (jobId) => {
  const response = await api.patch(`/admin/jobs/${jobId}/approve`);
  return response.data;
};

export const rejectAdminJob = async (jobId, rejectionReason) => {
  const response = await api.patch(`/admin/jobs/${jobId}/reject`, {
    rejectionReason,
  });
  return response.data;
};

export const publishAdminJob = async (jobId) => {
  const response = await api.patch(`/admin/jobs/${jobId}/publish`);
  return response.data;
};

export const closeAdminJob = async (jobId) => {
  const response = await api.patch(`/admin/jobs/${jobId}/close`);
  return response.data;
};

export const deleteAdminJob = async (jobId) => {
  const response = await api.delete(`/admin/jobs/${jobId}`);
  return response.data;
};

// ========================================
// APPLICATION APIs
// ========================================

// Apply for a job
export const applyForJob = async (applicationData) => {
  const response = await api.post("/applications", applicationData);
  return response.data;
};

// Get logged-in user's applications
export const getMyApplications = async () => {
  const response = await api.get("/applications/my");
  return response.data;
};

// Get applications received by the company
export const getCompanyApplications = async () => {
  const response = await api.get("/applications/company");
  return response.data;
};

// Update application status (Company)
export const updateApplicationStatus = async (applicationId, data) => {
  const response = await api.patch(
    `/applications/${applicationId}/status`,
    data,
  );
  return response.data;
};

// Withdraw an application (Job Seeker)
export const withdrawApplication = async (applicationId) => {
  const response = await api.patch(`/applications/${applicationId}/withdraw`);
  return response.data;
};

// ========================================
// AI RESUME MATCHING APIs
// ========================================

// Analyze resume against a selected job using AI
export const analyzeResumeWithAI = async (jobId) => {
  const response = await api.post(`/matching/ai/${jobId}`);
  return response.data;
};

// ========================================
// AI COVER LETTER APIs
// ========================================

// Generate an AI cover letter for a selected job
export const generateCoverLetter = async (jobId, tone = "professional") => {
  const response = await api.post(`/cover-letters/${jobId}/generate`, {
    tone,
  });

  return response.data;
};

// ========================================
// AI INTERVIEW PREPARATION APIs
// ========================================

// Generate AI interview questions for a selected job
export const generateInterviewQuestions = async (
  jobId,
  category = "mixed",
  difficulty = "medium",
) => {
  const response = await api.post(`/interviews/${jobId}/questions`, {
    category,
    difficulty,
  });

  return response.data;
};

// Evaluate a candidate's interview answer
export const evaluateInterviewAnswer = async (
  question,
  answer,
  category = "technical",
) => {
  const response = await api.post("/interviews/evaluate", {
    question,
    answer,
    category,
  });

  return response.data;
};

export default api;
