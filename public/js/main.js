document.addEventListener("DOMContentLoaded", () => {
  // Determine active layout hooks based on present structural elements
  if (document.getElementById("uploadForm")) initUploadPage();
  if (document.getElementById("jobForm")) initJobsPage();
  if (document.getElementById("historyTableBody")) initHistoryPage();
});

let stateResumeId = null;
let stateResumeData = null;

function initUploadPage() {
  const form = document.getElementById("uploadForm");
  const loader = document.getElementById("uploadLoader");
  const resultDiv = document.getElementById("parseResult");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById("resumeFile");
    if (!fileInput.files.length) return;

    const formData = new FormData();
    formData.append("resume", fileInput.files[0]);

    loader.classList.remove("d-none");
    resultDiv.classList.add("d-none");

    try {
      const res = await fetch("/api/resumes/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      loader.classList.add("d-none");

      if (json.error) return alert("System analysis error: " + json.error);

      stateResumeId = json.resumeId;
      stateResumeData = json.data;

      document.getElementById("candName").innerText = json.data.candidate_name;
      document.getElementById("candEmail").innerText = json.data.email;
      document.getElementById("skillBadges").innerHTML = json.data.skills
        .map((s) => `<span class="badge bg-secondary m-1">${s}</span>`)
        .join("");

      // Populate matching selector options
      await loadJobsToSelector();
      resultDiv.classList.remove("d-none");
    } catch (err) {
      loader.classList.add("d-none");
      alert("Network system interruption: " + err.message);
    }
  });

  document.getElementById("matchBtn").addEventListener("click", async () => {
    const jobId = document.getElementById("jobSelector").value;
    if (!jobId || !stateResumeId) return alert("Data scope binding error.");

    try {
      const res = await fetch(`/api/analyze/${stateResumeId}/${jobId}`, {
        method: "POST",
      });
      const json = await res.json();
      if (json.error) return alert(json.error);

      sessionStorage.setItem("lastAnalysis", JSON.stringify(json));
      window.location.href = "/result";
    } catch (e) {
      alert(e.message);
    }
  });
}

async function loadJobsToSelector() {
  const selector = document.getElementById("jobSelector");
  const res = await fetch("/api/jobs");
  const jobs = await res.json();
  selector.innerHTML = jobs
    .map(
      (j) =>
        `<option value="${j.id}">${j.job_title} (${j.company_name})</option>`,
    )
    .join("");
}

function initJobsPage() {
  const form = document.getElementById("jobForm");
  const list = document.getElementById("jobList");
  const search = document.getElementById("searchJob");
  let localizedJobs = [];

  const fetchJobs = async () => {
    const res = await fetch("/api/jobs");
    localizedJobs = await res.json();
    renderJobs(localizedJobs);
  };

  const renderJobs = (data) => {
    list.innerHTML = data
      .map(
        (j) => `
            <div class="card p-3 mb-2 bg-white">
                <div class="d-flex justify-content-between">
                    <h5>${j.job_title} <small class="text-muted">at ${j.company_name}</small></h5>
                    <button onclick="deleteJobAsset(${j.id})" class="btn btn-sm btn-outline-danger">Drop</button>
                </div>
                <div class="my-2">${j.required_skills.map((s) => `<span class="badge bg-dark m-1">${s}</span>`).join("")}</div>
                <p class="small text-muted mb-0">${j.job_description || "No system descriptor text block configured."}</p>
            </div>
        `,
      )
      .join("");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      job_title: document.getElementById("jobTitle").value,
      company_name: document.getElementById("compName").value,
      required_skills: document.getElementById("reqSkills").value,
      job_description: document.getElementById("jobDesc").value,
    };

    await fetch("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    form.reset();
    fetchJobs();
  });

  search.addEventListener("input", (e) => {
    const criteria = e.target.value.toLowerCase();
    const filtered = localizedJobs.filter(
      (j) =>
        j.job_title.toLowerCase().includes(criteria) ||
        j.required_skills.some((s) => s.toLowerCase().includes(criteria)),
    );
    renderJobs(filtered);
  });

  window.deleteJobAsset = async (id) => {
    if (!confirm("Confirm drop database index target job allocation sequence?"))
      return;
    await fetch(`/api/jobs/${id}`, { method: "DELETE" });
    fetchJobs();
  };

  fetchJobs();
}

async function initHistoryPage() {
  const res = await fetch("/api/analyze/history");
  const logs = await res.json();
  const tableBody = document.getElementById("historyTableBody");
  const search = document.getElementById("searchHistory");

  const renderTable = (data) => {
    tableBody.innerHTML = data
      .map(
        (l) => `
            <tr>
                <td>${new Date(l.analysis_date).toLocaleDateString()}</td>
                <td><strong>${l.candidate_name}</strong></td>
                <td>${l.job_title} <span class="text-muted">(${l.company_name})</span></td>
                <td><span class="badge bg-success">${l.match_percentage}%</span></td>
                <td><span class="badge bg-info text-dark">${l.text_similarity_percentage}%</span></td>
            </tr>
        `,
      )
      .join("");
  };

  search.addEventListener("input", (e) => {
    const filter = e.target.value.toLowerCase();
    const matched = logs.filter(
      (l) =>
        l.candidate_name.toLowerCase().includes(filter) ||
        l.job_title.toLowerCase().includes(filter),
    );
    renderTable(matched);
  });

  renderTable(logs);
}
