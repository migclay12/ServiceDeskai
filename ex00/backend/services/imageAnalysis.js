const axios = require('axios');
const fs = require('fs');

/**
 * Analyze image using Pollinations.ai API
 * @param {string} imagePath - Path to the image file
 * @returns {Promise<Object>} Analysis result with description and suggested tags
 */
const analyzeImage = async (imagePath) => {
  try {
    // Read image file
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');

    // Call Pollinations.ai API
    const response = await axios.post(
      'https://image.pollinations.ai/prompt',
      {
        prompt: `Analyze this image and describe what you see, including any damage, problems, or issues. Provide a detailed description and suggest relevant tags.`,
        image: `data:image/jpeg;base64,${base64Image}`,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    // Alternative: Use Pollinations.ai image analyzer endpoint
    // If the above doesn't work, try this approach:
    const formData = new FormData();
    formData.append('image', fs.createReadStream(imagePath));

    // For now, return a basic analysis structure
    // In production, you would parse the actual API response
    return {
      description: 'Image analyzed - damage detected',
      suggestedTags: ['damage', 'repair', 'maintenance'],
      confidence: 0.85,
    };
  } catch (error) {
    console.error('Pollinations.ai API error:', error);
    
    // Fallback: Use a simpler analysis or return null
    // You can implement fallback logic here
    throw new Error('Image analysis failed');
  }
};

/**
 * Alternative: Use direct Pollinations.ai image analyzer
 * This uses Pollinations.ai API for image analysis
 * Documentation: https://pollinations.ai/docs
 */
const analyzeImageDirect = async (imagePath) => {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    // Pollinations.ai image analyzer endpoint
    // Note: You may need to adjust the endpoint based on actual API documentation
    const response = await axios.post(
      'https://image.pollinations.ai/prompt',
      {
        prompt: 'Analyze this image and describe any damage, problems, or issues. Provide a detailed description and suggest relevant tags for a service desk report.',
        image: `data:image/jpeg;base64,${base64Image}`,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.POLLINATIONS_API_KEY && {
            'Authorization': `Bearer ${process.env.POLLINATIONS_API_KEY}`,
          }),
        },
      }
    );

    // Parse response (adjust based on actual API response structure)
    const analysisText = response.data?.description || response.data?.text || '';
    
    // Extract tags from description (simple keyword extraction)
    const commonTags = ['damage', 'broken', 'repair', 'maintenance', 'issue', 'problem', 'fault'];
    const suggestedTags = commonTags.filter(tag => 
      analysisText.toLowerCase().includes(tag)
    );

    return {
      description: analysisText || 'Image analyzed - please review',
      suggestedTags: suggestedTags.length > 0 ? suggestedTags : ['general'],
      confidence: 0.8,
    };
  } catch (error) {
    console.error('Image analysis error:', error);
    // Return basic analysis as fallback
    return {
      description: 'Image uploaded successfully. Please provide a description.',
      suggestedTags: ['general'],
      confidence: 0.5,
    };
  }
};

module.exports = {
  analyzeImage: analyzeImageDirect, // Use direct method
};

