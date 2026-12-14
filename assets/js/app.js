
(() => {
  "use strict";

  const KEY = "lirodSolarPowerPro.projects.v1";
  const $ = id => document.getElementById(id);

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  let projects = [];

  try {
    projects = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (error) {
    projects = [];
  }

  function saveProjects() {
    try {
      localStorage.setItem(KEY, JSON.stringify(projects));
      return true;
    } catch (error) {
      alert("Unable to save project. Check browser storage.");
      return false;
    }
  }

  function showView(name) {
    document.querySelectorAll(".view").forEach(view => {
      view.classList.toggle("active", view.id === "view-" + name);
    });

    document.querySelectorAll(".nav-item").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.view === name
      );
    });

    $("sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
      showView(button.dataset.go);
    });
  });

  $("menuToggle").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
  });

  function renderProjects() {
    $("projectCount").textContent = projects.length;

    const total = projects.reduce(
      (sum, project) => sum + (Number(project.kw) || 0),
      0
    );

    $("capacityTotal").textContent =
      total.toLocaleString(undefined, {
        maximumFractionDigits: 2
      }) + " kW";

    const rows = projects.map(project => `
      <div class="project-row">
        <div>
          <strong>${escapeHTML(project.name)}</strong>
          <br>
          <small>
            ${escapeHTML(project.location || "Location not set")}
            · ${new Date(project.created).toLocaleDateString()}
          </small>
        </div>
        <small>${Number(project.kw || 0)} kW</small>
        <button class="delete" data-delete="${project.id}">
          Delete
        </button>
      </div>
    `).join("");

    $("allProjects").innerHTML = projects.length
      ? rows
      : '<p class="empty">No saved projects.</p>';

    $("recentProjects").innerHTML = projects.length
      ? projects.slice(0, 3).map(project => `
        <div class="project-row">
          <div>
            <strong>${escapeHTML(project.name)}</strong>
            <br>
            <small>${escapeHTML(project.location || "Location not set")}</small>
          </div>
          <small>${Number(project.kw || 0)} kW</small>
        </div>
      `).join("")
      : '<p class="empty">No projects yet. Create your first customer project.</p>';

    document.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this project from this device?")) return;

        projects = projects.filter(
          project => project.id !== button.dataset.delete
        );

        if (saveProjects()) renderProjects();
      });
    });
  }

  $("projectForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("customerName").value.trim();
    if (!name) return;

    projects.unshift({
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),
      name,
      location: $("projectLocation").value.trim(),
      kw: Number($("projectKw").value) || 0,
      notes: $("projectNotes").value.trim(),
      created: new Date().toISOString()
    });

    if (saveProjects()) {
      $("projectForm").reset();
      renderProjects();
      alert("Project saved on this device.");
    }
  });

  $("calculateButton").addEventListener("click", () => {
    const daily = Number($("dailyKwh").value);
    const sun = Number($("sunHours").value);
    const derating = Number($("derating").value);
    const watts = Number($("panelWatts").value);

    if (
      !(daily > 0 && sun > 0 &&
      derating >= 0.5 && derating <= 1 &&
      watts > 0)
    ) {
      alert("Enter valid values. Derating must be 0.50–1.00.");
      return;
    }

    const requiredKwp = daily / (sun * derating);
    const panelCount = Math.ceil(requiredKwp * 1000 / watts);
    const installedKwp = panelCount * watts / 1000;

    $("calcResult").innerHTML = `
      <small>PRELIMINARY PV ARRAY ESTIMATE</small>
      <strong>${requiredKwp.toFixed(2)} kWp</strong>
      <p>
        ${panelCount} × ${watts} W modules =
        ${installedKwp.toFixed(2)} kWp installed DC capacity.
      </p>
    `;
  });

  function updateConnection() {
    const online = navigator.onLine;

    $("connectionStatus").textContent =
      online ? "● Online" : "● Offline";

    $("connectionStatus").style.color =
      online ? "#d7e9df" : "#f0b94a";
  }

  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);

  updateConnection();
  renderProjects();

  if ("serviceWorker" in navigator &&
      location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js")
        .catch(error => console.warn(error));
    });
  }
})();
