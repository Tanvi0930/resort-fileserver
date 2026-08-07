const path = require("path");
const fs = require("fs-extra");
const fileUtils = require("../utils/fileUtils");

class FileService {
  async uploadFile({ moduleName = "resortimage", organization = "", resortId = "", resortName = "", createdDate, entityId, file }) {
    // Determine resort folder name (prefers resortName e.g. "Sargam", then resortId or organization)
    const targetFolder = resortName || organization || resortId || "default";
    const targetDir = fileUtils.getDirectoryPath(
      "resortimage",
      targetFolder,
      createdDate
    );

    // Ensure target directory exists (e.g. E:\uploadfile\resortimage\Sargam\)
    await fs.ensureDir(targetDir);

    // Determine target file name
    const extension = path.extname(file.originalname) || ".jpg";
    let fileName = "";

    if (entityId) {
      fileName = `${entityId}${extension}`;
      const existingFile = await fileUtils.findFileByEntityId(targetDir, entityId);
      if (existingFile) {
        await fs.remove(existingFile);
      }
    } else if (file.originalname && file.originalname !== "blob" && file.originalname !== "image_picker") {
      const cleanBase = path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9_-]/g, "_");
      const candidateName = `${cleanBase}${extension}`;
      const candidatePath = path.join(targetDir, candidateName);

      if (await fs.pathExists(candidatePath)) {
        fileName = `${cleanBase}_${Date.now()}${extension}`;
      } else {
        fileName = candidateName;
      }
    } else {
      fileName = `image_${Date.now()}${extension}`;
    }

    const targetFilePath = path.join(targetDir, fileName);

    // Move file to target directory
    await fs.move(file.path, targetFilePath, { overwrite: true });

    const relativePath = ["resortimage", targetFolder, createdDate, fileName]
      .filter(Boolean)
      .join("/");

    return {
      message: "File uploaded successfully",
      fileName: fileName,
      resortName: targetFolder,
      resortId: resortId || targetFolder,
      module: "resortimage",
      path: `/${relativePath}`,
      url: `/${relativePath}`,
    };
  }

  async listFiles({ moduleName = "resortimage", organization = "", resortId = "", resortName = "" }) {
    const targetFolder = resortName || organization || resortId || "";
    if (targetFolder) {
      const targetDir = fileUtils.getDirectoryPath("resortimage", targetFolder);
      const relativePrefix = ["resortimage", targetFolder].filter(Boolean).join("/");
      return await fileUtils.listFilesInDirectory(targetDir, relativePrefix);
    }

    // If no specific resort folder requested, return all resort folders
    const baseResortDir = fileUtils.getDirectoryPath("resortimage");
    return await fileUtils.listSubdirectories(baseResortDir);
  }

  async listResortFolders() {
    const baseResortDir = fileUtils.getDirectoryPath("resortimage");
    return await fileUtils.listSubdirectories(baseResortDir);
  }

  async getFile({ moduleName = "resortimage", organization = "", resortId = "", resortName = "", createdDate, entityId, fileName }) {
    const targetFolder = resortName || organization || resortId || "";
    const targetDir = fileUtils.getDirectoryPath(
      "resortimage",
      targetFolder,
      createdDate
    );

    if (fileName) {
      const filePath = path.join(targetDir, fileName);
      if (await fs.pathExists(filePath)) {
        return filePath;
      }
    }

    if (entityId) {
      const existingFile = await fileUtils.findFileByEntityId(targetDir, entityId);
      if (existingFile) {
        return existingFile;
      }
    }

    const error = new Error("File not found");
    error.statusCode = 404;
    throw error;
  }

  async deleteFile({ moduleName = "resortimage", organization = "", resortId = "", resortName = "", fileName, entityId, filePath }) {
    const targetFolder = resortName || organization || resortId || "";
    const baseDir = fileUtils.getBaseDir();

    let targetFilePath = null;

    if (filePath) {
      const cleanPath = filePath.replace(/^\/+/, "");
      targetFilePath = path.join(baseDir, cleanPath);
    } else if (fileName) {
      const targetDir = fileUtils.getDirectoryPath("resortimage", targetFolder);
      targetFilePath = path.join(targetDir, fileName);
    } else if (entityId) {
      const targetDir = fileUtils.getDirectoryPath("resortimage", targetFolder);
      targetFilePath = await fileUtils.findFileByEntityId(targetDir, entityId);
    }

    if (!targetFilePath || !(await fs.pathExists(targetFilePath))) {
      const error = new Error("File not found");
      error.statusCode = 404;
      throw error;
    }

    await fs.remove(targetFilePath);

    return {
      message: "File deleted successfully",
    };
  }
}

module.exports = new FileService();
