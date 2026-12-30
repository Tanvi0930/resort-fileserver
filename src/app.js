const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs-extra");
const config = require("./config");
const fileRoutes = require("./routes/fileRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

const isAbsolute = path.isAbsolute(config.UPLOAD_DIR);
const uploadDir = isAbsolute
  ? config.UPLOAD_DIR
  : path.resolve(__dirname, "../../", config.UPLOAD_DIR);

// Ensure base resortimage folder exists in upload directory (e.g. E:\uploadfile\resortimage)
try {
  fs.ensureDirSync(path.join(uploadDir, "resortimage"));
} catch (e) {
  console.warn("Could not auto-create resortimage dir:", e.message);
}

// Enable CORS and cross-origin image access for all incoming requests (Flutter Web / Mobile / Desktop)
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Range"],
  })
);
app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "🚀 Resort Hub File Server is running successfully!",
    uploadDirectory: uploadDir,
    structure: "E:\\uploadfile\\resortimage\\<resortId>\\<image.jpg>",
    port: config.PORT,
  });
});

// Ping endpoint
app.get("/ping", (req, res) => {
  res.type("text/plain");
  res.send("pong");
});

// File API routes
app.use("/api/files", fileRoutes);
app.use("/api", fileRoutes);

// Static file serving options (cached for faster frontend reloads)
const staticOptions = {
  etag: true,
  lastModified: true,
  maxAge: "1d",
  setHeaders: (res) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Access-Control-Allow-Origin", "*");
  },
};

// Static file serving routes:
// 1. /resortimage/1/image1.jpg -> E:\uploadfile\resortimage\1\image1.jpg
app.use("/resortimage", express.static(path.join(uploadDir, "resortimage"), staticOptions));
// 2. /uploadfile/resortimage/1/image1.jpg
app.use("/uploadfile", express.static(uploadDir, staticOptions));
// 3. /uploads/...
app.use("/uploads", express.static(uploadDir, staticOptions));
// 4. Default root static
app.use(express.static(uploadDir, staticOptions));

// Global Error Handler
app.use(errorHandler);

module.exports = app;
