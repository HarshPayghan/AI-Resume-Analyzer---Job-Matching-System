const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const resumeRoutes = require("./routes/resumeRoutes");
const jobRoutes = require("./routes/jobRoutes");
const analysisRoutes = require("./routes/analysisRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Serve Views & Static Elements directly
app.use(express.static(path.join(__dirname, "../public")));
app.use("/views", express.static(path.join(__dirname, "../views")));

// API Mappings
app.use("/api/resumes", resumeRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/analyze", analysisRoutes);

// Single Page Routing Access Hooks
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "../views/index.html")),
);
app.get("/upload", (req, res) =>
  res.sendFile(path.join(__dirname, "../views/upload.html")),
);
app.get("/jobs", (req, res) =>
  res.sendFile(path.join(__dirname, "../views/jobs.html")),
);
app.get("/result", (req, res) =>
  res.sendFile(path.join(__dirname, "../views/result.html")),
);
app.get("/history", (req, res) =>
  res.sendFile(path.join(__dirname, "../views/history.html")),
);

const PORT = 3000;
app.listen(PORT, () =>
  console.log(
    `System operating at high optimization profiles on http://localhost:${PORT}`,
  ),
);
