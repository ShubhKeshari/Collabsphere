import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API calls
export const authAPI = {
  register: (name, email, password) =>
    apiClient.post('/auth/register', { name, email, password }),
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  getMe: () => apiClient.get('/auth/me'),
  searchUserByEmail: (email) =>
    apiClient.get('/auth/search', { params: { email } }),
};

// Project API calls
export const projectAPI = {
  createProject: (name, description) =>
    apiClient.post('/projects', { name, description }),
  getProjects: () => apiClient.get('/projects'),
  getProject: (id) => apiClient.get(`/projects/${id}`),
  addMember: (projectId, userIdToAdd) =>
    apiClient.put(`/projects/${projectId}/members`, { userIdToAdd }),
  makePublic: (projectId) =>
    apiClient.put(`/projects/${projectId}/public`),
  getPublicProject: (publicUrl) =>
    apiClient.get(`/projects/public/${publicUrl}`),
};

// Note API calls
export const noteAPI = {
  createNote: (payload) =>
    apiClient.post('/notes', payload),
  getProjectNotes: (projectId) =>
    apiClient.get(`/notes/project/${projectId}`),
  updateNote: (id, data) =>
    apiClient.put(`/notes/${id}`, data),
  deleteNote: (id) => apiClient.delete(`/notes/${id}`),
};

// File API calls
export const fileAPI = {
  uploadFile: (projectId, fileUrl, description) =>
    apiClient.post('/files', { projectId, fileUrl, description }),
  getProjectFiles: (projectId) =>
    apiClient.get(`/files/project/${projectId}`),
  deleteFile: (id) => apiClient.delete(`/files/${id}`),
  togglePin: (id) => apiClient.put(`/files/${id}/pin`),
};

// Gemini API calls
export const geminiAPI = {
  explainContent: (content, type) =>
    apiClient.post('/gemini/explain', { content, type }),
  generateDocs: (code) =>
    apiClient.post('/gemini/docs', { code }),
  generateReadme: (projectName, description, features, tech) =>
    apiClient.post('/gemini/readme', { projectName, description, features, tech }),
};

export default apiClient;
