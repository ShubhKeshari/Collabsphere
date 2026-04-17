const Project = require('../models/Project');
const User = require('../models/User');
const crypto = require('crypto');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
exports.createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      creator: req.userId,
      members: [req.userId],
    });

    res.status(201).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all projects for a user
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      members: req.userId,
    }).populate('creator').populate('members');

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('creator')
      .populate('members')
      .populate('notes')
      .populate('files');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add member to project
// @route   PUT /api/projects/:id/members
// @access  Private
exports.addMember = async (req, res) => {
  try {
    const { userIdToAdd } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (req.userId.toString() !== project.creator.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to add members' });
    }

    if (project.members.includes(userIdToAdd)) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    project.members.push(userIdToAdd);
    await project.save();

    await User.findByIdAndUpdate(userIdToAdd, { $push: { projects: project._id } });

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Make project public
// @route   PUT /api/projects/:id/public
// @access  Private
exports.makeProjectPublic = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    if (req.userId.toString() !== project.creator.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    project.isPublic = true;
    if (!project.publicUrl) {
      project.publicUrl = crypto.randomBytes(8).toString('hex');
    }
    project = await project.save();

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get public project
// @route   GET /api/projects/public/:publicUrl
// @access  Public
exports.getPublicProject = async (req, res) => {
  try {
    const project = await Project.findOne({ publicUrl: req.params.publicUrl, isPublic: true })
      .populate('creator')
      .populate('notes')
      .populate('files');

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
