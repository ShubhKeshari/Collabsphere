import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectAPI } from '../services/api';
import { Plus, X, Users, FileText, FolderOpen, Check } from 'lucide-react';
import '../styles/dashboard.css';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getProjects();
      setProjects(response.data.projects || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load projects');
      console.error('Error fetching projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await projectAPI.createProject(formData.name, formData.description);
      setFormData({ name: '', description: '' });
      setShowCreateForm(false);
      fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project');
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Welcome, {user.name || 'Developer'}!</h1>
        <p>Manage your collaborative projects</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-content">
        <div className="projects-section">
          <div className="section-header">
            <h2>Your Projects</h2>
            <button
              className={showCreateForm ? 'btn btn-cancel' : 'btn btn-new-project'}
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              {showCreateForm ? (
                <><X size={14} /> Cancel</>
              ) : (
                <><Plus size={14} /> New Project</>
              )}
            </button>
          </div>

          {showCreateForm && (
            <form className="create-project-form" onSubmit={handleCreateProject}>
              <div className="form-group">
                <label htmlFor="name">Project Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter project description"
                  rows="4"
                />
              </div>
              <button type="submit" className="btn btn-create-project">
                <Check size={15} /> Create Project
              </button>
            </form>
          )}

          {loading ? (
            <div className="loading">Loading your projects...</div>
          ) : projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects yet. Create your first project to get started!</p>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map(project => (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="project-card"
                >
                  <div className="project-card-header">
                    <h3>{project.name}</h3>
                    {project.isPublic && <span className="badge-public">Public</span>}
                  </div>
                  <p className="project-description">{project.description || 'No description'}</p>
                  <div className="project-meta">
                    <span className="meta-item">
                      <Users size={13} /> {project.members?.length || 0} members
                    </span>
                    <span className="meta-item">
                      <FileText size={13} /> {project.notes?.length || 0} notes
                    </span>
                    <span className="meta-item">
                      <FolderOpen size={13} /> {project.files?.length || 0} files
                    </span>
                  </div>
                  {project.creator?.name && (
                    <p className="creator-name">Created by {project.creator.name}</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
