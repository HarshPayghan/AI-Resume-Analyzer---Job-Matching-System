const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const resumeController = require("../controllers/resumeController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads/")),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

router.post("/upload", upload.single("resume"), resumeController.uploadResume);

module.exports = router;
