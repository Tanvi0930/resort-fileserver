const path = require("path");
const fs = require("fs");
require("dotenv").config();

let defaultUploadDir = path.join(__dirname, "../../uploads");
if (process.platform === "win32" && fs.existsSync("E:\\uploadfile")) {
  defaultUploadDir = "E:\\uploadfile";
}

module.exports = {
  PORT: process.env.PORT || 3005,
  UPLOAD_DIR: process.env.UPLOAD_DIR || defaultUploadDir,
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50 MB
  ALLOWED_EXTENSIONS: [
    "jpg",
    "jpeg",
    "png",
    "webp",
    "gif",
    "svg",
    "pdf",
    "doc",
    "docx",
    "xlsx",
    "zip",
  ],
};
