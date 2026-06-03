# AI Resume Analyzer & Job Match System

An AI-powered web application that analyzes PDF resumes and matches them with relevant job descriptions using Natural Language Processing (NLP) techniques. The system extracts candidate information, identifies skills, calculates job compatibility scores, and stores analysis history for future reference.

---

## Overview

The application combines a Node.js backend, a Python-based analytics engine, and a MySQL database to provide automated resume screening and job matching functionality.

### Key Objectives

- Parse and analyze PDF resumes.
- Extract candidate skills and contact information.
- Compare resumes with job descriptions.
- Generate compatibility scores using NLP techniques.
- Store jobs and analysis history in a MySQL database.
- Provide an intuitive web-based interface for recruiters and candidates.

---

## System Architecture

```text
               +--------------------------------------------------+
               |                 Frontend Client                  |
               |        HTML5, CSS3, JavaScript, Bootstrap 5      |
               +----------------------+---------------------------+
                                      |
                               HTTP / REST
                                      |
                                      v
               +--------------------------------------------------+
               |              Node.js / Express Server            |
               |      Routing, File Uploads, API Management       |
               +----------------------+---------------------------+
                                      |
                         child_process.spawn()
                                      |
                                      v
               +--------------------------------------------------+
               |                Python AI Engine                  |
               |      PDF Parsing, Skill Extraction, NLP          |
               +----------------------+---------------------------+
                                      |
                                   MySQL
                                      |
                                      v
               +--------------------------------------------------+
               |                  Database Layer                  |
               |                       MySQL                      |
               +--------------------------------------------------+
```

---

## Features

### Resume Analysis

- Upload PDF resumes.
- Extract text from resumes using pdfplumber.
- Identify candidate details such as:
  - Name
  - Email Address
  - Skills

### Job Management

- Add new job descriptions.
- Edit existing jobs.
- Delete jobs.
- View available job postings.

### Job Matching Engine

- Skill-based keyword matching.
- TF-IDF vectorization of resume and job description text.
- Cosine similarity scoring for relevance calculation.
- Overall match percentage generation.

### Analysis History

- Store analysis results in MySQL.
- View previously analyzed resumes.
- Track candidate-job matching records.

---

## Tech Stack

### Frontend

- HTML5
- CSS3
- JavaScript (ES6)
- Bootstrap 5

### Backend

- Node.js
- Express.js

### AI Processing Layer

- Python 3
- pdfplumber
- scikit-learn

### Database

- MySQL

### Additional Tools

- Multer (File Upload Handling)
- mysql2
- child_process

---

## Project Structure

```text
AI-Resume-Analyzer/
│
├── database/
│   └── schema.sql
│
├── python_ai/
│   ├── analyze.py
│   ├── resume_parser.py
│   ├── skill_extractor.py
│   └── matcher.py
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── analysisController.js
│   │   ├── jobController.js
│   │   └── resumeController.js
│   │
│   ├── routes/
│   │   ├── analysisRoutes.js
│   │   ├── jobRoutes.js
│   │   └── resumeRoutes.js
│   │
│   ├── uploads/
│   ├── app.js
│   └── package.json
│
├── public/
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── main.js
│
└── views/
    ├── index.html
    ├── upload.html
    ├── jobs.html
    ├── result.html
    └── history.html
```

---

## Database Schema

### jobs

Stores job descriptions and requirements.

```sql
job_id INT PRIMARY KEY AUTO_INCREMENT
title VARCHAR(255)
description TEXT
required_skills TEXT
created_at TIMESTAMP
```

### analysis_history

Stores resume analysis results.

```sql
analysis_id INT PRIMARY KEY AUTO_INCREMENT
candidate_name VARCHAR(255)
email VARCHAR(255)
job_id INT
skill_match_percentage FLOAT
similarity_score FLOAT
overall_score FLOAT
analyzed_at TIMESTAMP
```

---

## REST API Endpoints

### Resume APIs

```http
POST /api/resume/upload
```

Upload a PDF resume for analysis.

### Job APIs

```http
GET    /api/jobs
POST   /api/jobs
PUT    /api/jobs/:id
DELETE /api/jobs/:id
```

### Analysis APIs

```http
POST /api/analysis/:resumeId/:jobId
GET  /api/analysis/history
```

---

## Installation

### Prerequisites

- Node.js 18+
- Python 3.10+
- MySQL 8+

### 1. Clone Repository

```bash
git clone <repository-url>
cd AI-Resume-Analyzer
```

### 2. Create Database

```bash
mysql -u root -p < database/schema.sql
```

### 3. Install Node.js Dependencies

```bash
cd server
npm install
```

### 4. Install Python Dependencies

```bash
pip install pdfplumber scikit-learn
```

### 5. Configure Database

Update database credentials inside:

```text
server/config/db.js
```

```javascript
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "YOUR_PASSWORD",
  database: "ai_resume_analyzer",
});
```

### 6. Run Application

```bash
cd server
node app.js
```

Server starts at:

```text
http://localhost:3000
```

---

## Matching Methodology

### Skill Match Percentage

Measures how many required skills from the job description are present in the resume.

```text
( Matched Skills / Required Skills ) × 100
```

### Similarity Score

Uses:

- TF-IDF Vectorization
- Cosine Similarity

to compare resume content with job description text.

### Overall Match Score

Combines:

- Skill Match Percentage
- Cosine Similarity Score

to generate a final compatibility score.

---

## Future Enhancements

- Resume ranking for multiple candidates.
- AI-powered job recommendations.
- Named Entity Recognition (NER) using SpaCy.
- Candidate dashboard.
- Admin authentication and role management.
- Resume analytics visualization.
- Export reports to PDF and Excel.

---

## Screenshots

### 1. Home Dashboard

![Home Dashboard](screenshots/home-dashboard.png)

### 2. Resume Upload Page

![Resume Upload Page](screenshots/resume-upload.png)

### 3. Job Management Page

![Job Management Page](screenshots/job-management.png)

### 4. Analysis Result Page

![Analysis Result Page](screenshots/result-page.png)

### 5. Analysis History Page

![Analysis History Page](screenshots/history-page.png)

## Author

Harshal Payghan

B.Tech Information Technology

Passionate about Backend Development, AI Applications, and Full Stack Development.
