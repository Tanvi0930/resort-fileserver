const fileService = require("../services/fileService");

class FileController {
  async upload(req, res, next) {
    try {
      if (!req.file) {
        const error = new Error("No file uploaded. Please send a file in 'file' field.");
        error.statusCode = 400;
        throw error;
      }

      const params = { ...req.query, ...req.body };
      const {
        module = "resortimage",
        organization,
        resortId,
        resortName,
        createdDate,
        entityId,
      } = params;

      const result = await fileService.uploadFile({
        moduleName: "resortimage",
        organization,
        resortId,
        resortName: resortName || organization || resortId,
        createdDate,
        entityId,
        file: req.file,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async listFiles(req, res, next) {
    try {
      const params = { ...req.query, ...req.body };
      const {
        module = "resortimage",
        organization,
        resortId,
        resortName,
      } = params;

      const files = await fileService.listFiles({
        moduleName: "resortimage",
        organization,
        resortId,
        resortName: resortName || organization || resortId,
      });

      res.status(200).json({
        success: true,
        data: files,
      });
    } catch (error) {
      next(error);
    }
  }

  async listFolders(req, res, next) {
    try {
      const folders = await fileService.listResortFolders();
      res.status(200).json({
        success: true,
        data: folders,
      });
    } catch (error) {
      next(error);
    }
  }

  async getResortImages(req, res, next) {
    try {
      const identifier = req.params.identifier || req.params.resortId;
      const files = await fileService.listFiles({
        moduleName: "resortimage",
        resortName: identifier,
        resortId: identifier,
      });

      res.status(200).json({
        success: true,
        resort: identifier,
        data: files,
      });
    } catch (error) {
      next(error);
    }
  }

  async getFile(req, res, next) {
    try {
      const params = { ...req.query, ...req.body };
      const {
        module = "resortimage",
        organization,
        resortId,
        resortName,
        createdDate,
        entityId,
        fileName,
      } = params;

      const filePath = await fileService.getFile({
        moduleName: "resortimage",
        organization,
        resortId,
        resortName: resortName || organization || resortId,
        createdDate,
        entityId,
        fileName,
      });

      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }

  async deleteFile(req, res, next) {
    try {
      const params = { ...req.query, ...req.body };
      const {
        module = "resortimage",
        organization,
        resortId,
        resortName,
        fileName,
        entityId,
        filePath,
        path: pathParam,
      } = params;

      const result = await fileService.deleteFile({
        moduleName: "resortimage",
        organization,
        resortId,
        resortName: resortName || organization || resortId,
        fileName,
        entityId,
        filePath: filePath || pathParam,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FileController();
