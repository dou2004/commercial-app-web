import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises"; // Import promises version

const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
  destination: "uploads/", // folder where files will be stored
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // unique filename
  },
});

const upload = multer({ storage });

// Upload route
router.post("/", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  res.json({
    message: "File uploaded successfully",
    filePath: `/uploads/${req.file.filename}`, // relative path
  });
});

// Delete specific image endpoint
router.delete('/image', async (req, res) => {
  try {
    const { imagePath } = req.body;
    
    if (!imagePath) {
      return res.status(400).json({ success: false, error: 'Image path required' });
    }
    
    // Extract filename from path
    const filename = path.basename(imagePath);
    const filePath = path.join(process.cwd(), 'uploads', filename); // Use process.cwd() for absolute path
    
    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }
    
    // Delete the file
    await fs.unlink(filePath);
    
    res.json({ success: true, message: 'Image deleted successfully' });
    
  } catch (error) {
    console.error('Image deletion error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Cleanup unused images endpoint
router.delete('/cleanup', async (req, res) => {
  try {
    const { imagesInUse } = req.body;
    
    if (!imagesInUse || !Array.isArray(imagesInUse)) {
      return res.status(400).json({ success: false, error: 'imagesInUse array required' });
    }
    
    const uploadsDir = path.join(process.cwd(), 'uploads');
    
    // Read all files in uploads directory
    let allFiles;
    try {
      allFiles = await fs.readdir(uploadsDir);
    } catch (error) {
      // If uploads directory doesn't exist, return empty result
      if (error.code === 'ENOENT') {
        return res.json({ 
          success: true, 
          deleted: 0, 
          failed: 0, 
          results: [] 
        });
      }
      throw error;
    }
    
    // Filter out non-image files if needed (optional)
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const allImages = allFiles.filter(file => 
      imageExtensions.includes(path.extname(file).toLowerCase())
    );
    
    // Find images not in use
    const imagesToDelete = allImages.filter(imageFile => {
      const imagePath = `/uploads/${imageFile}`;
      return !imagesInUse.includes(imagePath);
    });
    
    // Delete unused images
    const deletionResults = await Promise.allSettled(
      imagesToDelete.map(async (imageFile) => {
        try {
          const filePath = path.join(uploadsDir, imageFile);
          await fs.unlink(filePath);
          return { image: imageFile, status: 'deleted' };
        } catch (error) {
          return { image: imageFile, status: 'failed', error: error.message };
        }
      })
    );
    
    // Format results
    const formattedResults = deletionResults.map(result => 
      result.status === 'fulfilled' ? result.value : result.reason
    );
    
    res.json({
      success: true,
      deleted: formattedResults.filter(r => r.status === 'deleted').length,
      failed: formattedResults.filter(r => r.status === 'failed').length,
      results: formattedResults
    });
    
  } catch (error) {
    console.error('Cleanup error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;