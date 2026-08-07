const path = require("path");
const fs = require("fs-extra");
const config = require("../config");

const getBaseDir = () => {
  return path.isAbsolute(config.UPLOAD_DIR)
    ? config.UPLOAD_DIR
    : path.resolve(__dirname, "../../", config.UPLOAD_DIR);
};

/**
 * Constructs the deterministic directory path based on request parameters.
 * Normalizes all resort uploads to resortimage folder (e.g., E:\uploadfile\resortimage\Sargam\)
 */
const getDirectoryPath = (moduleName = "resortimage", organization = "", createdDate = "") => {
  const baseDir = getBaseDir();
  // Always normalize moduleName to resortimage if it refers to resorts/resort
  let cleanModule = moduleName || "resortimage";
  if (cleanModule === "resorts" || cleanModule === "resort") {
    cleanModule = "resortimage";
  }

  const paths = [baseDir, cleanModule, organization ? String(organization) : "", createdDate ? String(createdDate) : ""].filter(Boolean);
  return path.join(...paths);
};

/**
 * Finds a file in the specified directory that matches the entityId,
 * regardless of its extension.
 */
const findFileByEntityId = async (dirPath, entityId) => {
  try {
    const exists = await fs.pathExists(dirPath);
    if (!exists) {
      return null;
    }

    const files = await fs.readdir(dirPath);
    const targetFile = files.find((file) => {
      const ext = path.extname(file);
      const basename = path.basename(file, ext);
      return basename === String(entityId);
    });

    if (targetFile) {
      return path.join(dirPath, targetFile);
    }
    return null;
  } catch (err) {
    if (err.code === "ENOENT") {
      return null;
    }
    throw err;
  }
};

/**
 * Lists all subdirectories inside a directory (e.g. E:\uploadfile\resortimage\)
 */
const listSubdirectories = async (dirPath) => {
  try {
    const exists = await fs.pathExists(dirPath);
    if (!exists) {
      return [];
    }

    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name);
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
};

/**
 * Lists all image files in a specific directory.
 */
const listFilesInDirectory = async (dirPath, relativePrefix = "") => {
  try {
    const exists = await fs.pathExists(dirPath);
    if (!exists) {
      return [];
    }

    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase().replace(".", "");
        if (["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext)) {
          const fullPath = path.join(dirPath, entry.name);
          const stats = await fs.stat(fullPath);
          const prefixClean = relativePrefix.replace(/^\/+|\/+$/g, "");
          const relUrl = `/${prefixClean}/${entry.name}`.replace(/\/+/g, "/");

          files.push({
            fileName: entry.name,
            url: relUrl,
            size: stats.size,
            createdAt: stats.birthtime || stats.mtime,
            updatedAt: stats.mtime,
          });
        }
      }
    }

    // Sort newest first
    files.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return files;
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    throw err;
  }
};

module.exports = {
  getBaseDir,
  getDirectoryPath,
  findFileByEntityId,
  listSubdirectories,
  listFilesInDirectory,
};
