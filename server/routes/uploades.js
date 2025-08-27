// In your backend routes (e.g., routes/uploads.js)
const fs = require('fs').promises;
const path = require('path');

// Delete unused images endpoint
router.delete('/cleanup', async (req, res) => {
  try {
    const { imagesInUse } = req.body; // Array of image URLs currently in use
    
    // Get all images from uploads directory
    const uploadsDir = path.join(__dirname, '../uploads');
    const allImages = await fs.readdir(uploadsDir);
    
    // Find images not in use
    const imagesToDelete = allImages.filter(image => {
      const imagePath = `/uploads/${image}`;
      return !imagesInUse.includes(imagePath);
    });
    
    // Delete unused images
    const deletionResults = await Promise.allSettled(
      imagesToDelete.map(async (image) => {
        try {
          await fs.unlink(path.join(uploadsDir, image));
          return { image, status: 'deleted' };
        } catch (error) {
          return { image, status: 'failed', error: error.message };
        }
      })
    );
    
    res.json({
      success: true,
      deleted: deletionResults.filter(r => r.status === 'fulfilled' && r.value.status === 'deleted').length,
      failed: deletionResults.filter(r => r.status === 'rejected' || r.value.status === 'failed').length,
      results: deletionResults
    });
    
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});