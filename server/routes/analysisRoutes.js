const express = require("express");
const router = express.Router();
const analysisController = require("../controllers/analysisController");

router.post("/:resumeId/:jobId", analysisController.analyzeMatch);
router.get("/history", analysisController.getHistory);

module.exports = router;
