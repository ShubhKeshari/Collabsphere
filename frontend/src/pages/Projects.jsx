import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectAPI } from '../services/api';
import { ArrowLeft, Users, FileText, FolderOpen } from 'lucide-react';
import '../styles/projects.css';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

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
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="projects-container">
      <div className="projects-header">
        <div>
          <h1>Your Projects</h1>
          <p>Manage and collaborate on your development projects</p>
        </div>
        <Link to="/dashboard" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

    
      {loading ? (
        <div className="loading">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <p>No projects found.</p>
          <Link to="/dashboard" className="btn btn-primary">
            Create a Project
          </Link>
        </div>
      ) : (
        <div className="projects-list">
          {projects.map(project => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="project-list-item"
            >
              <div className="project-list-header">
                <h3>{project.name}</h3>
                {project.isPublic && <span className="badge-public">Public</span>}
              </div>
              <p className="project-list-description">{project.description || 'No description'}</p>
              <div className="project-list-meta">
                <span><Users size={13} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />{project.members?.length || 0} members</span>
                <span><FileText size={13} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />{project.notes?.length || 0} notes</span>
                <span><FolderOpen size={13} style={{ verticalAlign: 'text-bottom', marginRight: 3 }} />{project.files?.length || 0} files</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
