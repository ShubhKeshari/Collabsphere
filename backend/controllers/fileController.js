const File = require('../models/File');
const Project = require('../models/Project');
const cloudinary = require('cloudinary').v2;
const config = require('../config');

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinaryName,
  api_key: config.cloudinaryApiKey,
  api_secret: config.cloudinaryApiSecret,
});

// Helper function to upload to Cloudinary
const uploadToCloudinary = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto',
        public_id: filename.split('.')[0],
        folder: 'collabsphere/files',
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

// @desc    Upload a file
// @route   POST /api/files
// @access  Private
exports.uploadFile = async (req, res) => {
  try {
    const { projectId, description } = req.body;
    const { originalname, mimetype, size, buffer } = req.file || {};

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided' });
    }

    if (!projectId) {
      return res.status(400).json({ success: false, message: 'Project ID is required' });
    }

    const codeExtensions = ['.js', '.py', '.java', '.cpp', '.ts', '.jsx', '.tsx', '.go', '.rb'];
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp'];
    const isCode = codeExtensions.some(ext => originalname?.toLowerCase().endsWith(ext));
    const isImage = imageExtensions.some(ext => originalname?.toLowerCase().endsWith(ext)) || 
                    mimetype?.startsWith('image/');
    const language = isCode ? originalname?.split('.').pop() : null;

    // Upload to Cloudinary
    const cloudinaryResult = await uploadToCloudinary(buffer, originalname);
    const fileUrl = cloudinaryResult.secure_url;

    // Create file record in database
    const file = await File.create({
      filename: originalname || 'file',
      originalName: originalname || 'unknown',
      fileType: mimetype || 'unknown',
      fileUrl: fileUrl,
      fileSize: size || 0,
      project: projectId,
      uploadedBy: req.userId,
      description: description || '',
      isCode,
      isImage,
      language,
    });

    await Project.findByIdAndUpdate(projectId, { $push: { files: file._id } });

    const populatedFile = await File.findById(file._id).populate('uploadedBy');

    res.status(201).json({
      success: true,
      file: populatedFile,
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get files for a project
// @route   GET /api/files/project/:projectId
// @access  Private
exports.getProjectFiles = async (req, res) => {
  try {
    const files = await File.find({ project: req.params.projectId })
      .populate('uploadedBy')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id).populate('uploadedBy');

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    // Get the project to check if user is creator
    const project = await Project.findById(file.project);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Allow deletion if user is the uploader OR the project creator
    const fileUploaderId = String(file.uploadedBy._id);
    const currentUserId = String(req.userId);
    const projectCreatorId = String(project.creator);

    const isUploader = fileUploaderId === currentUserId;
    const isProjectCreator = projectCreatorId === currentUserId;

    if (!isUploader && !isProjectCreator) {
      return res.status(403).json({ success: false, message: 'Only the uploader or project creator can delete this file' });
    }

    // Delete from Cloudinary if fileUrl exists
    if (file.fileUrl && file.fileUrl.includes('cloudinary')) {
      try {
        // Extract public_id from Cloudinary URL
        const publicId = file.fileUrl.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`collabsphere/files/${publicId}`);
      } catch (cloudinaryErr) {
        console.error('Error deleting from Cloudinary:', cloudinaryErr);
        // Continue with database deletion even if Cloudinary deletion fails
      }
    }

    // Delete from database
    await File.findByIdAndDelete(req.params.id);
    await Project.findByIdAndUpdate(file.project, { $pull: { files: file._id } });

    res.status(200).json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Pin/Unpin a file
// @route   PUT /api/files/:id/pin
// @access  Private
exports.togglePin = async (req, res) => {
  try {
    let file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    file.isPinned = !file.isPinned;
    file = await file.save();

    res.status(200).json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
