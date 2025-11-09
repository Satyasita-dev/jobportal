
const apiUrl = "http://localhost:8080/api/jobs";

// Elements
const allJobsLink = document.getElementById("allJobsLink");
const dashboardLink = document.getElementById("dashboardLink");
const allJobsSection = document.getElementById("allJobsSection");
const dashboardSection = document.getElementById("dashboardSection");
const jobList = document.getElementById("jobList");
const dashboardJobList = document.getElementById("dashboardJobList");
const addJobBtn = document.getElementById("addJobBtn");

// Navigation handlers (toggle view + highlight)
allJobsLink.addEventListener("click", (e) => {
  e.preventDefault();
  showSection("all");
});
dashboardLink.addEventListener("click", (e) => {
  e.preventDefault();
  showSection("dashboard");
});

function showSection(name) {
  if (name === "all") {
    allJobsSection.classList.remove("hidden"); allJobsSection.classList.add("visible");
    dashboardSection.classList.remove("visible"); dashboardSection.classList.add("hidden");
    allJobsLink.classList.add("active"); dashboardLink.classList.remove("active");
    fetchJobs(); // refresh public jobs
  } else {
    dashboardSection.classList.remove("hidden"); dashboardSection.classList.add("visible");
    allJobsSection.classList.remove("visible"); allJobsSection.classList.add("hidden");
    dashboardLink.classList.add("active"); allJobsLink.classList.remove("active");
    fetchDashboardJobs(); // refresh admin list
  }
}

/* ---------- Public All Jobs (with Apply button) ---------- */
async function fetchJobs() {
  jobList.innerHTML = "<p>Loading...</p>";
  try {
    const res = await fetch(apiUrl);
    const jobs = await res.json();
    jobList.innerHTML = "";
    if (!jobs || jobs.length === 0) {
      jobList.innerHTML = "<p>No jobs available.</p>";
      return;
    }
    jobs.forEach(job => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${escapeHtml(job.title)}</h3>
        <p><strong>Company:</strong> ${escapeHtml(job.company)}</p>
        <p><strong>Location:</strong> ${escapeHtml(job.location)}</p>
        <p><strong>Type:</strong> ${escapeHtml(job.type)}</p>
        <p>${escapeHtml(job.description)}</p>
        <button onclick="applyJob('${escapeJs(job.title)}')">Apply</button>
      `;
      jobList.appendChild(card);
    });
  } catch (err) {
    console.error("Failed to load jobs:", err);
    jobList.innerHTML = "<p>Error loading jobs.</p>";
  }
}

function applyJob(title) {
  // simple success feedback; no backend call required per your request
  alert(`✅ You have successfully applied for "${title}"`);
}

/* ---------- Dashboard (Add + Delete only) ---------- */
addJobBtn.addEventListener("click", async () => {
  const title = document.getElementById("title").value.trim();
  const company = document.getElementById("company").value.trim();
  const location = document.getElementById("location").value.trim();
  const type = document.getElementById("type").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!title || !company || !location || !type || !description) {
    alert("Please fill all fields.");
    return;
  }

  const job = { title, company, location, type, description };

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job)
    });
    if (!res.ok) throw new Error("Failed to add job");
    // reset form
    document.getElementById("title").value = "";
    document.getElementById("company").value = "";
    document.getElementById("location").value = "";
    document.getElementById("type").value = "";
    document.getElementById("description").value = "";
    alert("Job added successfully.");
    fetchDashboardJobs();
  } catch (err) {
    console.error("Add job error:", err);
    alert("Failed to add job.");
  }
});

async function fetchDashboardJobs() {
  dashboardJobList.innerHTML = "<p>Loading...</p>";
  try {
    const res = await fetch(apiUrl);
    const jobs = await res.json();
    dashboardJobList.innerHTML = "";
    if (!jobs || jobs.length === 0) {
      dashboardJobList.innerHTML = "<p>No jobs created yet.</p>";
      return;
    }
    jobs.forEach(job => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${escapeHtml(job.title)}</h3>
        <p><strong>Company:</strong> ${escapeHtml(job.company)}</p>
        <p><strong>Location:</strong> ${escapeHtml(job.location)}</p>
        <p><strong>Type:</strong> ${escapeHtml(job.type)}</p>
        <p>${escapeHtml(job.description)}</p>
        <button class="delete" onclick="deleteJob(${job.id})">Delete</button>
      `;
      dashboardJobList.appendChild(card);
    });
  } catch (err) {
    console.error("Failed to load dashboard jobs:", err);
    dashboardJobList.innerHTML = "<p>Error loading jobs.</p>";
  }
}

async function deleteJob(id) {
  if (!confirm("Delete this job?")) return;
  try {
    const res = await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    alert("Job deleted.");
    fetchDashboardJobs();
  } catch (err) {
    console.error("Delete error:", err);
    alert("Failed to delete job.");
  }
}

/* ---------- Helpers ---------- */
function escapeHtml(s) {
  if (!s) return "";
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
function escapeJs(s) {
  if (!s) return "";
  return String(s).replaceAll("'", "\\'");
}

/* ---------- Initial state ---------- */
showSection("all"); // show All Jobs by default
