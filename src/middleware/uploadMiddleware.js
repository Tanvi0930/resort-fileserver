const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");
const config = require("../config");

// Ensure temp directory exists
const baseDir = path.isAbsolute(config.UPLOAD_DIR)
  ? config.UPLOAD_DIR
  : path.resolve(__dirname, "../../", config.UPLOAD_DIR);
const tempDir = path.join(baseDir, "temp");
fs.ensureDirSync(tempDir);

// Configure multer to use disk storage in a temp folder
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter to allow only supported extensions
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
  if (config.ALLOWED_EXTENSIONS.includes(ext)) {
    cb(null, true);
  } else {
    const error = new Error(
      `Invalid file type .${ext}. Allowed types: ${config.ALLOWED_EXTENSIONS.join(", ")}`
    );
    error.statusCode = 400;
    cb(error);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE,
  },
  fileFilter: fileFilter,
});

module.exports = upload;
