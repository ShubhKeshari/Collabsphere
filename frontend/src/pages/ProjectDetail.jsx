import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, noteAPI, fileAPI, geminiAPI, authAPI } from '../services/api';
import {
  ArrowLeft, Users, FileText, FolderOpen, BarChart3, Sparkles,
  Plus, X, Check, Pencil, Trash2, Upload, Download, Search, BookOpen,
  FileCode, Image, File, Copy, Loader
} from 'lucide-react';
import '../styles/project-detail.css';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [project, setProject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [showAddFile, setShowAddFile] = useState(false);
  const [memberEmail, setMemberEmail] = useState('');
  const [noteForm, setNoteForm] = useState({ title: '', content: '', tags: '' });
  const [editingNote, setEditingNote] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileDescription, setFileDescription] = useState('');
  const [fileUploading, setFileUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [selectedContent, setSelectedContent] = useState('');
  const [viewingNote, setViewingNote] = useState(null);
  const [viewingFile, setViewingFile] = useState(null);

  const fetchProjectData = useCallback(async () => {
    try {
      setLoading(true);
      const [projectRes, notesRes, filesRes] = await Promise.all([
        projectAPI.getProject(id),
        noteAPI.getProjectNotes(id),
        fileAPI.getProjectFiles(id),
      ]);
      
      setProject(projectRes.data.project);
      setNotes(notesRes.data.notes || []);
      setFiles(filesRes.data.files || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!memberEmail.trim()) {
      setError('Please provide an email');
      return;
    }

    try {
      // First, search for user by email
      const userRes = await authAPI.searchUserByEmail(memberEmail);
      const userId = userRes.data.user.id;

      // Then add member to project
      await projectAPI.addMember(id, userId);
      
      setShowAddMember(false);
      setMemberEmail('');
      setError('');
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add member');
    }
  };

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (!noteForm.title.trim()) {
      setError('Note title is required');
      return;
    }

    try {
      const payload = {
        title: noteForm.title,
        content: noteForm.content,
        projectId: id,
        tags: noteForm.tags ? noteForm.tags.split(',').map(t => t.trim()) : [],
      };

      if (editingNote) {
        await noteAPI.updateNote(editingNote._id, payload);
      } else {
        await noteAPI.createNote(payload);
      }

      setNoteForm({ title: '', content: '', tags: '' });
      setEditingNote(null);
      setShowAddNote(false);
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteAPI.deleteNote(noteId);
        await fetchProjectData();
      } catch (err) {
        setError('Failed to delete note');
      }
    }
  };

  const handleEditNote = (note) => {
    setNoteForm({
      title: note.title,
      content: note.content,
      tags: note.tags?.join(', ') || '',
    });
    setEditingNote(note);
    setShowAddNote(true);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setError('');
    }
  };

  const handleUploadFile = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload');
      return;
    }

    try {
      setFileUploading(true);
      
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('projectId', id);
      formData.append('description', fileDescription);

      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

      setSelectedFile(null);
      setFileDescription('');
      setShowAddFile(false);
      setError('');
      await fetchProjectData();
    } catch (err) {
      setError(err.message || 'Failed to upload file');
    } finally {
      setFileUploading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      try {
        await fileAPI.deleteFile(fileId);
        setError('');
        await fetchProjectData();
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.message || 'Failed to delete file';
        setError(errorMsg);
        console.error('Delete file error:', err);
      }
    }
  };

  const handleExplainContent = async () => {
    if (!selectedContent.trim()) {
      setError('Please select something to explain');
      return;
    }

    try {
      setAiLoading(true);
      setError('');
      const result = await geminiAPI.explainContent(selectedContent, 'code');
      setAiResult({ type: 'explanation', content: result.data.explanation });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to explain content';
      setError('Error: ' + errorMsg);
      console.error('Explain content error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateDocs = async () => {
    if (!selectedContent.trim()) {
      setError('Please select code to generate docs for');
      return;
    }

    try {
      setAiLoading(true);
      setError('');
      const result = await geminiAPI.generateDocs(selectedContent);
      setAiResult({ type: 'docs', content: result.data.documentation });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to generate docs';
      setError('Error: ' + errorMsg);
      console.error('Generate docs error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateReadme = async () => {
    try {
      setAiLoading(true);
      setError('');
      const result = await geminiAPI.generateReadme(
        project.name,
        project.description,
        [],
        []
      );
      setAiResult({ type: 'readme', content: result.data.readme });
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to generate README';
      setError('Error: ' + errorMsg);
      console.error('Generate README error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const getFileIcon = (file) => {
    if (file.isCode) return <FileCode size={18} />;
    if (file.isImage) return <Image size={18} />;
    return <File size={18} />;
  };

  if (loading) {
    return <div className="project-detail-container"><div className="loading">Loading project...</div></div>;
  }

  if (error && !project) {
    return (
      <div className="project-detail-container">
        <div className="error-message">{error}</div>
        <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-detail-container">
        <div className="empty-state">
          <p>Project not found</p>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="project-detail-container">
      <button onClick={() => navigate('/dashboard')} className="btn-back">
        <ArrowLeft size={15} /> Back to Dashboard
      </button>

      <div className="project-detail-header">
        <div>
          <h1>{project.name}</h1>
          {project.isPublic && <span className="badge-public">Public Project</span>}
          <p className="project-description">{project.description || 'No description'}</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Tabs */}
      <div className="tabs-container">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={14} /> Overview
          </button>
          <button 
            className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            <FileText size={14} /> Notes ({notes.length})
          </button>
          <button 
            className={`tab ${activeTab === 'files' ? 'active' : ''}`}
            onClick={() => setActiveTab('files')}
          >
            <FolderOpen size={14} /> Files ({files.length})
          </button>
          <button 
            className={`tab ${activeTab === 'team' ? 'active' : ''}`}
            onClick={() => setActiveTab('team')}
          >
            <Users size={14} /> Team ({project.members?.length || 0})
          </button>
          <button 
            className={`tab ${activeTab === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai')}
          >
            <Sparkles size={14} /> AI Tools
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="project-detail-grid">
            <div className="stat-card">
              <div className="stat-icon"><Users size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{project.members?.length || 0}</div>
                <div className="stat-label">Team Members</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><FileText size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{notes.length}</div>
                <div className="stat-label">Notes</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><FolderOpen size={20} /></div>
              <div className="stat-content">
                <div className="stat-value">{files.length}</div>
                <div className="stat-label">Files</div>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h2>Project Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Created By</label>
                <p>{project.creator?.name || 'Unknown'}</p>
              </div>
              <div className="info-item">
                <label>Created On</label>
                <p>{new Date(project.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="info-item">
                <label>Last Updated</label>
                <p>{new Date(project.updatedAt).toLocaleDateString()}</p>
              </div>
              <div className="info-item">
                <label>Project Status</label>
                <p>{project.isPublic ? 'Public' : 'Private'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Tab */}
      {activeTab === 'notes' && (
        <div className="tab-content">
          <div className="section-actions">
            <h2>Project Notes</h2>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setEditingNote(null);
                setNoteForm({ title: '', content: '', tags: '' });
                setShowAddNote(!showAddNote);
              }}
            >
              {showAddNote ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Note</>}
            </button>
          </div>

          {showAddNote && (
            <form className="add-note-form" onSubmit={handleCreateNote}>
              <div className="form-group">
                <label>Note Title</label>
                <input
                  type="text"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({...noteForm, title: e.target.value})}
                  placeholder="Enter note title"
                  required
                />
              </div>
              <div className="form-group">
                <label>Content (Markdown)</label>
                <textarea
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({...noteForm, content: e.target.value})}
                  placeholder="Write your note here... Markdown supported"
                  rows="8"
                />
              </div>
              <div className="form-group">
                <label>Tags (comma-separated)</label>
                <input
                  type="text"
                  value={noteForm.tags}
                  onChange={(e) => setNoteForm({...noteForm, tags: e.target.value})}
                  placeholder="e.g. documentation, important"
                />
              </div>
              <button type="submit" className="btn btn-create-project">
                <Check size={15} /> {editingNote ? 'Update Note' : 'Create Note'}
              </button>
            </form>
          )}

          {notes.length === 0 ? (
            <div className="empty-state">
              <p>No notes yet. Create one to get started!</p>
            </div>
          ) : (
            <div className="notes-list">
              {notes.map(note => (
                <div key={note._id} className="note-card" onClick={() => setViewingNote(note)} style={{cursor: 'pointer'}}>
                  <div className="note-header">
                    <h3>{note.title}</h3>
                    <div className="note-actions" onClick={(e) => e.stopPropagation()}>
                      <button 
                        className="btn-icon"
                        onClick={() => handleEditNote(note)}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button 
                        className="btn-icon danger"
                        onClick={() => handleDeleteNote(note._id)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  {note.tags?.length > 0 && (
                    <div className="note-tags">
                      {note.tags.map((tag, i) => (
                        <span key={i} className="tag">{tag}</span>
                      ))}
                    </div>
                  )}
                  <p className="note-content">{note.content?.substring(0, 200)}...</p>
                  <p className="note-meta">By {note.author?.name} · {new Date(note.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Files Tab */}
      {activeTab === 'files' && (
        <div className="tab-content">
          <div className="section-actions">
            <h2>Project Files</h2>
            <button 
              className="btn btn-primary"
              onClick={() => {
                setShowAddFile(!showAddFile);
                setSelectedFile(null);
                setFileDescription('');
              }}
            >
              {showAddFile ? <><X size={14} /> Cancel</> : <><Upload size={14} /> Upload File</>}
            </button>
          </div>

          {showAddFile && (
            <form className="upload-form" onSubmit={handleUploadFile}>
              <div 
                className="upload-area"
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  style={{display: 'none'}}
                />
                <div className="upload-placeholder">
                  <p><Upload size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />{selectedFile ? selectedFile.name : 'Click to select a file'}</p>
                  <small>Supported: .js, .py, .java, .txt, .md, images, etc.</small>
                </div>
              </div>
              {selectedFile && (
                <div className="form-group">
                  <label>Description (optional)</label>
                  <textarea
                    value={fileDescription}
                    onChange={(e) => setFileDescription(e.target.value)}
                    placeholder="Add a description for this file..."
                    rows="4"
                  />
                </div>
              )}
              {selectedFile && (
                <button 
                  type="submit" 
                  disabled={fileUploading}
                  className="btn btn-create-project"
                >
                  {fileUploading ? <><Loader size={15} className="spin" /> Uploading...</> : <><Check size={15} /> Upload File</>}
                </button>
              )}
            </form>
          )}

          {files.length === 0 ? (
            <div className="empty-state">
              <p>No files uploaded yet. Upload files to share with team!</p>
            </div>
          ) : (
            <div className="files-list">
              {files.map(file => (
                <div key={file._id} className="file-card" onClick={() => setViewingFile(file)} style={{cursor: 'pointer'}}>
                  <div className="file-icon">
                    {getFileIcon(file)}
                  </div>
                  <div className="file-info">
                    <h4>{file.originalName}</h4>
                    <p className="file-meta">{file.fileType} · {(file.fileSize / 1024).toFixed(2)} KB</p>
                    {file.description && <p className="file-desc">{file.description}</p>}
                    <p className="file-uploader">Uploaded by {file.uploadedBy?.name}</p>
                  </div>
                  <button 
                    className="btn-icon danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFile(file._id);
                    }}
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Team Tab */}
      {activeTab === 'team' && (
        <div className="tab-content">
          <div className="section-actions">
            <h2>Team Members</h2>
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddMember(!showAddMember)}
            >
              {showAddMember ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Add Member</>}
            </button>
          </div>

          {showAddMember && (
            <form className="add-member-form" onSubmit={handleAddMember}>
              <div className="form-group">
                <label>Member Email</label>
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="Enter member email"
                  required
                />
              </div>
              <button type="submit" className="btn btn-create-project">
                <Check size={15} /> Add Member
              </button>
            </form>
          )}

          {project.members && project.members.length > 0 ? (
            <div className="members-grid">
              {project.members.map(member => (
                <div key={member._id} className="member-card">
                  <div className="member-avatar">{member.name?.charAt(0) || '?'}</div>
                  <div className="member-info">
                    <h4>{member.name}</h4>
                    <p>{member.email}</p>
                    {project.creator?._id === member._id && (
                      <span className="badge badge-primary">Creator</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted">No team members yet</p>
          )}
        </div>
      )}

      {/* AI Tools Tab */}
      {activeTab === 'ai' && (
        <div className="tab-content">
          <div className="section-actions">
            <h2>AI-Powered Tools</h2>
          </div>

          <div className="ai-tools-grid">
            <div className="ai-card">
              <div className="ai-icon"><Search size={20} /></div>
              <h3>Explain Code/Content</h3>
              <p>Get AI-powered explanations for any code snippet or text</p>
              <textarea 
                value={selectedContent}
                onChange={(e) => setSelectedContent(e.target.value)}
                placeholder="Paste code or text here..."
                rows="6"
                className="ai-textarea"
              />
              <button 
                onClick={handleExplainContent}
                disabled={aiLoading || !selectedContent.trim()}
                className="btn btn-primary"
              >
                {aiLoading ? <><Loader size={14} /> Analyzing...</> : <><Search size={14} /> Explain</>}
              </button>
            </div>

            <div className="ai-card">
              <div className="ai-icon"><BookOpen size={20} /></div>
              <h3>Generate Documentation</h3>
              <p>Auto-generate JSDoc and API documentation for your code</p>
              <textarea 
                value={selectedContent}
                onChange={(e) => setSelectedContent(e.target.value)}
                placeholder="Paste code here..."
                rows="6"
                className="ai-textarea"
              />
              <button 
                onClick={handleGenerateDocs}
                disabled={aiLoading || !selectedContent.trim()}
                className="btn btn-primary"
              >
                {aiLoading ? <><Loader size={14} /> Generating...</> : <><FileText size={14} /> Generate Docs</>}
              </button>
            </div>

            <div className="ai-card">
              <div className="ai-icon"><BookOpen size={20} /></div>
              <h3>Generate README</h3>
              <p>Create a professional README.md for your project</p>
              <button 
                onClick={handleGenerateReadme}
                disabled={aiLoading}
                className="btn btn-primary"
                style={{ marginTop: '4.5rem' }}
              >
                {aiLoading ? <><Loader size={14} /> Generating...</> : <><Sparkles size={14} /> Create README</>}
              </button>
            </div>
          </div>

          {aiResult && (
            <div className="ai-result">
              <div className="result-header">
                <h3>AI Result — {aiResult.type === 'explanation' ? 'Explanation' : aiResult.type === 'docs' ? 'Documentation' : 'README'}</h3>
                <button 
                  className="btn-icon"
                  onClick={() => setAiResult(null)}
                  title="Close"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="result-content">
                <pre>{aiResult.content}</pre>
              </div>
              <button 
                className="btn btn-secondary"
                onClick={() => navigator.clipboard.writeText(aiResult.content)}
              >
                <Copy size={14} /> Copy to Clipboard
              </button>
            </div>
          )}
        </div>
      )}

      {/* Note Viewing Modal */}
      {viewingNote && (
        <div className="modal-overlay" onClick={() => setViewingNote(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewingNote.title}</h2>
              <button 
                className="modal-close"
                onClick={() => setViewingNote(null)}
              >
                <X size={16} />
              </button>
            </div>
            
            {viewingNote.tags?.length > 0 && (
              <div className="modal-tags">
                {viewingNote.tags.map((tag, i) => (
                  <span key={i} className="tag">{tag}</span>
                ))}
              </div>
            )}

            <div className="modal-body">
              <div className="note-content-full">
                {viewingNote.content?.split('\n').map((line, i) => (
                  <p key={i}>{line || '\u00A0'}</p>
                ))}
              </div>
            </div>

            <div className="modal-footer">
              <p className="note-meta">By {viewingNote.author?.name} · {new Date(viewingNote.createdAt).toLocaleDateString()}</p>
              <div className="modal-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    setViewingNote(null);
                    handleEditNote(viewingNote);
                  }}
                >
                  <Pencil size={13} /> Edit
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => {
                    setViewingNote(null);
                    handleDeleteNote(viewingNote._id);
                  }}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* File Viewing Modal */}
      {viewingFile && (
        <div className="modal-overlay" onClick={() => setViewingFile(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewingFile.originalName}</h2>
              <button 
                className="modal-close"
                onClick={() => setViewingFile(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div className="modal-body">
              {viewingFile.isImage ? (
                <div className="file-image-container">
                  <img 
                    src={viewingFile.fileUrl} 
                    alt={viewingFile.originalName}
                    className="file-image"
                  />
                </div>
              ) : null}
              
              <div className="file-details">
                <div className="detail-row">
                  <strong>File Type</strong> <span>{viewingFile.fileType}</span>
                </div>
                <div className="detail-row">
                  <strong>File Size</strong> <span>{(viewingFile.fileSize / 1024).toFixed(2)} KB</span>
                </div>
                <div className="detail-row">
                  <strong>Uploaded By</strong> <span>{viewingFile.uploadedBy?.name}</span>
                </div>
                <div className="detail-row">
                  <strong>Uploaded On</strong> <span>{new Date(viewingFile.createdAt).toLocaleDateString()}</span>
                </div>
                {viewingFile.description && (
                  <div className="detail-row">
                    <strong>Description</strong>
                    <p className="file-desc-full">{viewingFile.description}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <div className="modal-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = viewingFile.fileUrl;
                    a.download = viewingFile.originalName;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                  }}
                >
                  <Download size={13} /> Download
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => {
                    setViewingFile(null);
                    handleDeleteFile(viewingFile._id);
                  }}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
