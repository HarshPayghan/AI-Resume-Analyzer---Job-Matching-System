const { spawn } = require("child_process");
const path = require("path");
const db = require("../config/db");
const fs = require("fs");

const pythonPath = process.platform === "win32" ? "python" : "python3";

exports.uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No resume file uploaded." });
  }

  const filePath = path.resolve(req.file.path);
  const scriptPath = path.resolve(__dirname, "../../python_ai/analyze.py");

  const pyProcess = spawn(pythonPath, [scriptPath, "parse", filePath]);

  let dataString = "";
  let errorString = "";

  pyProcess.stdout.on("data", (data) => {
    dataString += data.toString();
  });

  pyProcess.stderr.on("data", (data) => {
    errorString += data.toString();
  });

  pyProcess.on("close", async (code) => {
    // Cleanup file system
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    if (code !== 0 || errorString) {
      return res
        .status(500)
        .json({ error: errorString || "Python parsing failure" });
    }

    try {
      const parsedData = JSON.parse(dataString.trim());
      if (parsedData.error)
        return res.status(400).json({ error: parsedData.error });

      const [result] = await db.query(
        `INSERT INTO resumes (candidate_name, email, skills, resume_text) VALUES (?, ?, ?, ?)`,
        [
          parsedData.candidate_name,
          parsedData.email,
          JSON.stringify(parsedData.skills),
          parsedData.resume_text,
        ],
      );

      res.status(201).json({
        message: "Resume processed and stored successfully",
        resumeId: result.insertId,
        data: parsedData,
      });
    } catch (err) {
      res
        .status(500)
        .json({ error: "Failed to persist parsing metrics: " + err.message });
    }
  });
};
