const db = require("../config/db");

exports.getJobs = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM jobs ORDER BY id DESC");
    res.json(
      rows.map((r) => ({
        ...r,
        required_skills: JSON.parse(r.required_skills),
      })),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createJob = async (req, res) => {
  const { job_title, company_name, required_skills, job_description } =
    req.body;
  try {
    const skillsArr = Array.isArray(required_skills)
      ? required_skills
      : required_skills.split(",").map((s) => s.trim());
    const [result] = await db.query(
      "INSERT INTO jobs (job_title, company_name, required_skills, job_description) VALUES (?, ?, ?, ?)",
      [job_title, company_name, JSON.stringify(skillsArr), job_description],
    );
    res
      .status(201)
      .json({ id: result.insertId, message: "Job created cleanly" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateJob = async (req, res) => {
  const { id } = req.params;
  const { job_title, company_name, required_skills, job_description } =
    req.body;
  try {
    const skillsArr = Array.isArray(required_skills)
      ? required_skills
      : required_skills.split(",").map((s) => s.trim());
    await db.query(
      "UPDATE jobs SET job_title=?, company_name=?, required_skills=?, job_description=? WHERE id=?",
      [job_title, company_name, JSON.stringify(skillsArr), job_description, id],
    );
    res.json({ message: "Job parameters optimized" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    await db.query("DELETE FROM jobs WHERE id = ?", [req.params.id]);
    res.json({ message: "Job resource structural drop verified" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
