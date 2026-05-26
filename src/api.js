import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({ baseURL: API_BASE });

// Auth
export const login = (email, password) =>
  api.post('/auth/login', { email, password });

// Projects
export const getProjects = (params) => api.get('/projects', { params });
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const getProjectSummary = (id) => api.get(`/projects/${id}/summary`);

// Transactions
export const getTransactions = (params) => api.get('/transactions', { params });
export const getChartData = (projectId) => api.get(`/transactions/chart/${projectId}`);
export const getDashboardOverview = () => api.get('/transactions/dashboard/overview');
export const createTransaction = (data) => api.post('/transactions', data);
export const updateTransaction = (id, data) => api.put(`/transactions/${id}`, data);
export const deleteTransaction = (id) => api.delete(`/transactions/${id}`);

// Documents
export const getDocuments = (params) => api.get('/documents', { params });
export const createDocument = (data) => api.post('/documents', data);
export const updateDocument = (id, data) => api.put(`/documents/${id}`, data);
export const deleteDocument = (id) => api.delete(`/documents/${id}`);

// Users
export const getUsers = () => api.get('/users');
export const createUser = (data) => api.post('/users', data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const toggleUserStatus = (id) => api.patch(`/users/${id}/toggle-status`);

// Milestones & PO Items
export const getMilestones    = (projectId)             => api.get(`/projects/${projectId}/milestones`);
export const completeMilestone= (projectId, tipe, data) => api.post(`/projects/${projectId}/milestones/${tipe}/complete`, data);
export const uncompleteMilestone = (projectId, tipe)   => api.delete(`/projects/${projectId}/milestones/${tipe}`);
export const getPOItems       = (projectId)             => api.get(`/projects/${projectId}/milestones/po-items`);
export const createPOItem     = (projectId, data)       => api.post(`/projects/${projectId}/milestones/po-items`, data);
export const updatePOItem     = (projectId, itemId, data) => api.put(`/projects/${projectId}/milestones/po-items/${itemId}`, data);
export const deletePOItem     = (projectId, itemId)     => api.delete(`/projects/${projectId}/milestones/po-items/${itemId}`);

// Progress (manual input)
export const getProgressData    = (projectId)           => api.get(`/projects/${projectId}/progress`);
export const saveProgressData   = (projectId, data)     => api.post(`/projects/${projectId}/progress`, data);
export const deleteProgressData = (projectId, entryId)  => api.delete(`/projects/${projectId}/progress/${entryId}`);
