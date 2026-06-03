const { spawn } = require("child_process");
const path = require("path");
const db = require("../config/db");

const pythonPath = process.platform === "win32" ? "python" : "python3";

exports.analyzeMatch = async (req, res) => {
  const { resumeId, jobId } = req.params;
  try {
    const [resumes] = await db.query("SELECT * FROM resumes WHERE id = ?", [
      resumeId,
    ]);
    const [jobs] = await db.query("SELECT * FROM jobs WHERE id = ?", [jobId]);

    if (!resumes.length || !jobs.length) {
      return res
        .status(404)
        .json({
          error: "Entities requested for context cross reference don't exist.",
        });
    }

    const resume = resumes[0];
    const job = jobs[0];

    const payload = {
      resume_skills: JSON.parse(resume.skills),
      job_skills: JSON.parse(job.required_skills),
      resume_text: resume.resume_text,
      job_description: job.job_description,
    };

    const scriptPath = path.resolve(__dirname, "../../python_ai/analyze.py");
    const pyProcess = spawn(pythonPath, [
      scriptPath,
      "match",
      JSON.stringify(payload),
    ]);

    let dataString = "";
    let errorString = "";

    pyProcess.stdout.on("data", (data) => {
      dataString += data.toString();
    });
    pyProcess.stderr.on("data", (data) => {
      errorString += data.toString();
    });

    pyProcess.on("close", async (code) => {
      if (code !== 0 || errorString) {
        return res
          .status(500)
          .json({
            error: errorString || "Python execution vector interrupted",
          });
      }

      const analysisResult = JSON.parse(dataString.trim());

      const [insertResult] = await db.query(
        `INSERT INTO analysis (resume_id, job_id, match_percentage, text_similarity_percentage, matching_skills, missing_skills) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          resumeId,
          jobId,
          analysisResult.match_percentage,
          analysisResult.text_similarity_percentage,
          JSON.stringify(analysisResult.matching_skills),
          JSON.stringify(analysisResult.missing_skills),
        ],
      );

      res.json({
        analysisId: insertResult.insertId,
        ...analysisResult,
        candidate_name: resume.candidate_name,
        job_title: job.job_title,
        company_name: job.company_name,
      });
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const [rows] = await db.query(`
            SELECT a.*, r.candidate_name, j.job_title, j.company_name 
            FROM analysis a
            JOIN resumes r ON a.resume_id = r.id
            JOIN jobs j ON a.job_id = j.id
            ORDER BY a.analysis_date DESC
        `);
    res.json(
      rows.map((r) => ({
        ...r,
        matching_skills: JSON.parse(r.matching_skills),
        missing_skills: JSON.parse(r.missing_skills),
      })),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
