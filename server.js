const app = require("./src/app");
const config = require("./src/config");

const server = app.listen(config.PORT, "0.0.0.0", () => {
    console.log(`✅ File Server is running on http://0.0.0.0:${config.PORT} (localhost:${config.PORT})`);
});

server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
        console.error(`❌ Port ${config.PORT} is already in use by another process.`);
        console.error(`👉 Stop the existing process or change PORT in .env.`);
    } else {
        console.error("Server error:", err);
    }
    process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
    console.error("UNHANDLED REJECTION! 💥 Shutting down...");
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});
