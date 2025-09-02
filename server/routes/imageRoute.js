// routes/imageRoute.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";

const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Unique filename
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only images are allowed"));
    }
    cb(null, true);
  },
});

// Upload multiple images
router.post("/", upload.array("images", 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }
  const filePaths = req.files.map((file) => `/uploads/${file.filename}`);
  res.json({
    message: "Files uploaded successfully",
    filePaths, // Array of file paths
  });
});

// Delete specific image
router.delete("/image", async (req, res) => {
  try {
    const { imagePath } = req.body;
    if (!imagePath) {
      return res.status(400).json({ success: false, error: "Image path required" });
    }
    const filename = path.basename(imagePath);
    const filePath = path.join(process.cwd(), "uploads", filename);
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({ success: false, error: "Image not found" });
    }
    await fs.unlink(filePath);
    res.json({ success: true, message: "Image deleted successfully" });
  } catch (error) {
    console.error("Image deletion error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// Cleanup unused images
router.delete("/cleanup", async (req, res) => {
  try {
    const { imagesInUse } = req.body;
    if (!imagesInUse || !Array.isArray(imagesInUse)) {
      return res.status(400).json({ success: false, error: "imagesInUse array required" });
    }
    const uploadsDir = path.join(process.cwd(), "uploads");
    let allFiles;
    try {
      allFiles = await fs.readdir(uploadsDir);
    } catch (error) {
      if (error.code === "ENOENT") {
        return res.json({ success: true, deleted: 0, failed: 0, results: [] });
      }
      throw error;
    }
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"];
    const allImages = allFiles.filter((file) =>
      imageExtensions.includes(path.extname(file).toLowerCase())
    );
    const imagesToDelete = allImages.filter(
      (imageFile) => !imagesInUse.includes(`/uploads/${imageFile}`)
    );
    const deletionResults = await Promise.allSettled(
      imagesToDelete.map(async (imageFile) => {
        try {
          const filePath = path.join(uploadsDir, imageFile);
          await fs.unlink(filePath);
          return { image: imageFile, status: "deleted" };
        } catch (error) {
          return { image: imageFile, status: "failed", error: error.message };
        }
      })
    );
    const formattedResults = deletionResults.map((result) =>
      result.status === "fulfilled" ? result.value : result.reason
    );
    res.json({
      success: true,
      deleted: formattedResults.filter((r) => r.status === "deleted").length,
      failed: formattedResults.filter((r) => r.status === "failed").length,
      results: formattedResults,
    });
  } catch (error) {
    console.error("Cleanup error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;