
(() => {
  "use strict";

  const catalog = window.LiRodPVCatalog || [];
  const view = document.getElementById("view-catalog");

  if (!view) return;

  const escapeHTML = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    }[c]));

  const KEY = "lirodSolarPowerPro.catalog.v1";

  let saved = [];

  try {
    saved = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (error) {
    saved = [];
  }

  view.innerHTML = `
    <div class="page-heading">
      <div>
        <p class="eyebrow">PHILIPPINE MARKET · APP-002</p>
        <h1>Philippine PV Catalog</h1>
        <p class="muted">Search and manage solar equipment references.</p>
      </div>
    </div>

    <div class="panel">
      <h2>Equipment Reference Library</h2>
      <p class="muted">
        Reference specifications must be checked against manufacturer
        datasheets. Supplier prices must be verified before quotation.
      </p>

      <div class="fields">
        <label>Search equipment
          <input id="catalogSearch" type="search"
            placeholder="Search name, category or description">
        </label>

        <label>Equipment category
          <select id="catalogCategory">
            <option value="">All categories</option>
          </select>
        </label>
      </div>

      <p class="note">
        Price status: Not verified. No live supplier prices are assumed.
      </p>
      <div id="catalogResults" class="records"></div>
    </div>

    <div class="panel">
      <h2>Add supplier reference</h2>
      <p class="muted">
        Record an actual supplier quotation or verified market price.
      </p>

      <form id="catalogForm">
        <label>Equipment name
          <input id="catalogName" required
            placeholder="e.g. 550 W N-type solar module">
        </label>

        <div class="fields">
          <label>Brand
            <input id="catalogBrand" placeholder="Brand">
          </label>
          <label>Model
            <input id="catalogModel" placeholder="Model number">
          </label>
        </div>

        <label>Category
          <input id="catalogNewCategory" required
            placeholder="e.g. Solar panels">
        </label>

        <label>Supplier
          <input id="catalogSupplier" placeholder="Supplier name">
        </label>

        <div class="fields">
          <label>Verified unit price (₱)
            <input id="catalogPrice" type="number" min="0"
              step=".01" placeholder="Leave blank if unknown">
          </label>
          <label>Price date
            <input id="catalogDate" type="date">
          </label>
        </div>

        <label>Source / product URL
          <input id="catalogSource" type="url"
            placeholder="https://...">
        </label>

        <label>Specifications / notes
          <textarea id="catalogNotes" rows="3"
            placeholder="Datasheet details, ratings and supplier notes"></textarea>
        </label>

        <button class="primary" type="submit">
          Save Supplier Reference
        </button>
      </form>
    </div>

    <div class="section-title">
      <div>
        <h2>Saved supplier references</h2>
        <p class="muted">Stored locally on this device.</p>
      </div>
    </div>
    <div id="savedCatalog" class="records"></div>
  `;

  const $ = id => document.getElementById(id);

  const categories = [...new Set(
    catalog.map(item => item.category)
  )].sort();

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    $("catalogCategory").appendChild(option);
  });

  function renderCatalog() {
    const query = $("catalogSearch").value.toLowerCase().trim();
    const category = $("catalogCategory").value;

    const results = catalog.filter(item => {
      const text = [
        item.name, item.category, item.description
      ].join(" ").toLowerCase();

      return text.includes(query) &&
        (!category || item.category === category);
    });

    $("catalogResults").innerHTML = results.length
      ? results.map(item => `
        <article class="project-row">
          <div>
            <small>${escapeHTML(item.category)}</small>
            <br>
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.description)}</p>
            <small>Unit: ${escapeHTML(item.unit)}</small>
            <p class="note">Supplier price: Not verified</p>
          </div>
        </article>
      `).join("")
      : '<p class="empty">No matching equipment found.</p>';
  }

  function renderSaved() {
    $("savedCatalog").innerHTML = saved.length
      ? saved.map((item, index) => `
        <article class="project-row">
          <div>
            <strong>${escapeHTML(item.name)}</strong>
            <p>${escapeHTML(item.category)}</p>
            <small>Brand: ${escapeHTML(item.brand || "Not entered")}</small>
            <br>
            <small>Model: ${escapeHTML(item.model || "Not entered")}</small>
            <br>
            <small>Supplier: ${escapeHTML(item.supplier || "Not entered")}</small>
            <p>
              ${item.price === null
                ? "Price not entered"
                : "₱" + Number(item.price).toLocaleString("en-PH")}
            </p>
            <small>
              Price date: ${escapeHTML(item.date || "Not entered")}
            </small>
            ${item.source ? `
              <p><a href="${escapeHTML(item.source)}"
                target="_blank" rel="noopener">Open source</a></p>
            ` : ""}
            <p>${escapeHTML(item.notes || "")}</p>
          </div>
          <button class="delete" data-remove="${index}">
            Delete
          </button>
        </article>
      `).join("")
      : '<p class="empty">No supplier references saved yet.</p>';

    document.querySelectorAll("[data-remove]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this supplier reference?")) return;

        saved.splice(Number(button.dataset.remove), 1);
        localStorage.setItem(KEY, JSON.stringify(saved));
        renderSaved();
      });
    });
  }

  $("catalogSearch").addEventListener("input", renderCatalog);
  $("catalogCategory").addEventListener("change", renderCatalog);

  $("catalogForm").addEventListener("submit", event => {
    event.preventDefault();

    const source = $("catalogSource").value.trim();

    if (source) {
      try {
        const url = new URL(source);
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        alert("Enter a valid HTTP or HTTPS source URL.");
        return;
      }
    }

    const rawPrice = $("catalogPrice").value;

    saved.unshift({
      name: $("catalogName").value.trim(),
      brand: $("catalogBrand").value.trim(),
      model: $("catalogModel").value.trim(),
      category: $("catalogNewCategory").value.trim(),
      supplier: $("catalogSupplier").value.trim(),
      price: rawPrice === "" ? null : Number(rawPrice),
      date: $("catalogDate").value,
      source,
      notes: $("catalogNotes").value.trim()
    });

    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
      $("catalogForm").reset();
      renderSaved();
      alert("Supplier reference saved on this device.");
    } catch {
      alert("Unable to save. Check available browser storage.");
    }
  });

  renderCatalog();
  renderSaved();
})();
