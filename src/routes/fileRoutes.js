const express = require("express");
const fileController = require("../controllers/fileController");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Upload endpoint (stores in E:\uploadfile\resortimage\<resortName_or_id>\)
router.post("/upload", upload.single("file"), fileController.upload);

// List resort folders under resortimage (e.g. /api/files/folders or /api/files/resortimage)
router.get("/folders", fileController.listFolders);
router.get("/resortimage", fileController.listFolders);

// List files endpoint (e.g. /api/files/list?module=resortimage&resortName=Sargam)
router.get("/list", fileController.listFiles);

// Get resort images by resort name or ID (e.g. /api/files/resortimage/Sargam or /api/files/resortimage/1)
router.get("/resortimage/:identifier", fileController.getResortImages);
router.get("/resorts/:identifier", fileController.getResortImages);

// Delete file endpoint
router.delete("/delete", fileController.deleteFile);
router.delete("/", fileController.deleteFile);

// Get/serve specific file endpoint
router.get("/", fileController.getFile);

module.exports = router;
