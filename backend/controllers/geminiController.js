const axios = require('axios');
const config = require('../config');

// @desc    Explain code or notes using Gemini
// @route   POST /api/gemini/explain
// @access  Private
exports.explainContent = async (req, res) => {
  try {
    const { content, type } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    if (!config.geminiApiKey) {
      return res.status(500).json({ success: false, message: 'Gemini API key not configured' });
    }

    const prompt =
      type === 'code'
        ? `Please explain the following code in detail:\n\n${content}`
        : `Please explain the following text:\n\n${content}`;

    console.log('Calling Gemini API with prompt length:', prompt.length);

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${config.geminiApiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    console.log('Gemini API response received, status:', response.status);

    // Safely extract the text from response
    if (!response.data.candidates || !response.data.candidates[0] || !response.data.candidates[0].content) {
      console.error('Invalid response structure:', JSON.stringify(response.data));
      throw new Error('Invalid response from Gemini API - missing candidates data');
    }

    const explanation = response.data.candidates[0].content.parts[0].text;

    res.status(200).json({
      success: true,
      explanation,
    });
  } catch (error) {
    console.error('Explain content error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code,
    });
    const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to explain content';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// @desc    Generate documentation using Gemini
// @route   POST /api/gemini/docs
// @access  Private
exports.generateDocs = async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Code is required' });
    }

    if (!config.geminiApiKey) {
      return res.status(500).json({ success: false, message: 'Gemini API key not configured' });
    }

    const prompt = `Please generate comprehensive JSDoc/documentation for the following code:\n\n${code}`;

    console.log('Calling Gemini API for docs generation, prompt length:', prompt.length);

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${config.geminiApiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    console.log('Gemini API response received for docs, status:', response.status);

    // Safely extract the text from response
    if (!response.data.candidates || !response.data.candidates[0] || !response.data.candidates[0].content) {
      console.error('Invalid response structure:', JSON.stringify(response.data));
      throw new Error('Invalid response from Gemini API - missing candidates data');
    }

    const documentation = response.data.candidates[0].content.parts[0].text;

    res.status(200).json({
      success: true,
      documentation,
    });
  } catch (error) {
    console.error('Generate docs error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code,
    });
    const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to generate documentation';
    res.status(500).json({ success: false, message: errorMessage });
  }
};

// @desc    Generate README using Gemini
// @route   POST /api/gemini/readme
// @access  Private
exports.generateReadme = async (req, res) => {
  try {
    const { projectName, description, features, tech } = req.body;

    if (!projectName) {
      return res.status(400).json({ success: false, message: 'Project name is required' });
    }

    if (!config.geminiApiKey) {
      return res.status(500).json({ success: false, message: 'Gemini API key not configured' });
    }

    const prompt = `Please generate a professional README.md file for a project with the following details:
    
Project Name: ${projectName}
Description: ${description || 'A developer collaboration platform'}
Features: ${features && features.length > 0 ? features.join(', ') : 'Collaboration, File sharing, AI-powered insights'}
Technologies: ${tech && tech.length > 0 ? tech.join(', ') : 'MERN Stack'}

The README should include sections for: Project Overview, Features, Tech Stack, Installation, Usage, and Contributing.`;

    console.log('Calling Gemini API for README generation, project:', projectName);

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${config.geminiApiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    console.log('Gemini API response received for README, status:', response.status);

    // Safely extract the text from response
    if (!response.data.candidates || !response.data.candidates[0] || !response.data.candidates[0].content) {
      console.error('Invalid response structure:', JSON.stringify(response.data));
      throw new Error('Invalid response from Gemini API - missing candidates data');
    }

    const readme = response.data.candidates[0].content.parts[0].text;

    res.status(200).json({
      success: true,
      readme,
    });
  } catch (error) {
    console.error('Generate README error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code,
    });
    const errorMessage = error.response?.data?.error?.message || error.message || 'Failed to generate README';
    res.status(500).json({ success: false, message: errorMessage });
  }
};
