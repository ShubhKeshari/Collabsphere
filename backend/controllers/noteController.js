const Note = require('../models/Note');
const Project = require('../models/Project');

// @desc    Create a note
// @route   POST /api/notes
// @access  Private
exports.createNote = async (req, res) => {
  try {
    const { title, content, projectId, tags } = req.body;

    const note = await Note.create({
      title,
      content,
      project: projectId,
      author: req.userId,
      tags: tags || [],
    });

    await Project.findByIdAndUpdate(projectId, { $push: { notes: note._id } });

    const populatedNote = await Note.findById(note._id).populate('author').populate('project');

    res.status(201).json({
      success: true,
      note: populatedNote,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get notes for a project
// @route   GET /api/notes/project/:projectId
// @access  Private
exports.getProjectNotes = async (req, res) => {
  try {
    const notes = await Note.find({ project: req.params.projectId })
      .populate('author')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a note
// @route   PUT /api/notes/:id
// @access  Private
exports.updateNote = async (req, res) => {
  try {
    let note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    if (note.author.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('author');

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('author');

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Get the project to check if user is creator
    const project = await Project.findById(note.project);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Allow deletion if user is the author OR the project creator
    const noteAuthorId = String(note.author._id);
    const currentUserId = String(req.userId);
    const projectCreatorId = String(project.creator);

    const isAuthor = noteAuthorId === currentUserId;
    const isProjectCreator = projectCreatorId === currentUserId;

    if (!isAuthor && !isProjectCreator) {
      return res.status(403).json({ success: false, message: 'Only the author or project creator can delete this note' });
    }

    await Note.findByIdAndDelete(req.params.id);
    await Project.findByIdAndUpdate(note.project, { $pull: { notes: note._id } });

    res.status(200).json({
      success: true,
      message: 'Note deleted',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
