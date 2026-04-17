const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a project name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    notes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Note',
      },
    ],
    files: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
      },
    ],
    isPublic: {
      type: Boolean,
      default: false,
    },
    publicUrl: {
      type: String,
      unique: true,
      sparse: true,
    },
    analytics: {
      notesCreated: {
        type: Number,
        default: 0,
      },
      filesUploaded: {
        type: Number,
        default: 0,
      },
      memberActivity: [
        {
          userId: mongoose.Schema.Types.ObjectId,
          notes: Number,
          files: Number,
          lastActive: Date,
        },
      ],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
