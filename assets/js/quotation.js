
(() => {
  "use strict";

  const BOM_KEY = "lirodSolarPowerPro.boms.v1";
  const QUOTE_KEY = "lirodSolarPowerPro.quotations.v1";
  const root = document.getElementById("view-quotation");
  if (!root) return;

  const $ = id => document.getElementById(id);
  const n = value => Math.max(0, Number(value) || 0);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;",
    '"': "&quot;", "'": "&#39;"
  }[c]));
  const money = value => "₱" + n(value).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function read(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  let boms = read(BOM_KEY);
  let quotations = read(QUOTE_KEY);
  let currentQuote = null;

  function audit(bom) {
    const active = (bom.items || []).filter(x => n(x.quantity) > 0);
    const missing = active.filter(x => n(x.price) <= 0);
    const unverified = active.filter(x =>
      n(x.price) > 0 && x.priceVerified !== true
    );

    return {
      ready: active.length > 0 &&
        missing.length === 0 &&
        unverified.length === 0,
      missing,
      unverified
    };
  }

  function render() {
    boms = read(BOM_KEY);
    quotations = read(QUOTE_KEY);

    const ready = boms.filter(b => audit(b).ready);
    const drafts = boms.filter(b => !audit(b).ready);

    $("quotationBom").innerHTML =
      '<option value="">Select a verified BOM</option>' +
      ready.map(b =>
        `<option value="${esc(b.id)}">${esc(b.name)} — ${n(b.capacityKwp).toFixed(2)} kWp — ${money(b.total)}</option>`
      ).join("");

    $("quotationBomStatus").innerHTML =
      `<p><b>Ready BOMs:</b> ${ready.length} &nbsp; <b>Draft BOMs:</b> ${drafts.length}</p>` +
      (drafts.length
        ? '<p class="note">Draft BOMs cannot be quoted. Verify all active item prices and supplier details first.</p>'
        : '<p class="note">No incomplete BOMs need pricing review.</p>');

    $("quotationRecords").innerHTML = quotations.length
      ? quotations.map(q => `
        <div class="project-row">
          <div><strong>${esc(q.number)}</strong><br>
          <small>${esc(q.customer)} · ${esc(q.projectName)}</small></div>
          <strong>${money(q.total)}</strong>
          <button type="button" data-open-quote="${esc(q.id)}">View</button>
        </div>`).join("")
      : '<p class="empty">No saved quotations yet.</p>';

    $("quotationRecords").querySelectorAll("[data-open-quote]").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = quotations.find(x => x.id === btn.dataset.openQuote);
        if (q) preview(q);
      });
    });
  }

  function createQuotation() {
    boms = read(BOM_KEY);
    const bom = boms.find(x => String(x.id) === $("quotationBom").value);

    if (!bom) {
      alert("Select a saved BOM first.");
      return;
    }

    const check = audit(bom);
    if (!check.ready) {
      alert("Quotation blocked. This BOM has missing or unverified supplier prices. Complete the BOM pricing audit first.");
      render();
      return;
    }

    const customer = $("quoteCustomer").value.trim();
    if (!customer) {
      alert("Enter the customer name.");
      $("quoteCustomer").focus();
      return;
    }

    const now = new Date();
    const number = "LRSP-" +
      now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0") + "-" +
      String(now.getTime()).slice(-5);

    const record = {
      id: String(Date.now()),
      number,
      date: now.toISOString(),
      bomId: bom.id,
      projectName: bom.name || "Solar PV Installation",
      location: bom.location || "",
      customer,
      address: $("quoteAddress").value.trim(),
      phone: $("quotePhone").value.trim(),
      email: $("quoteEmail").value.trim(),
      validity: n($("quoteValidity").value) || 15,
      payment: $("quotePayment").value.trim(),
      timeline: $("quoteTimeline").value.trim(),
      warranty: $("quoteWarranty").value.trim(),
      notes: $("quoteNotes").value.trim(),
      items: bom.items.filter(x => n(x.quantity) > 0).map(x => ({
        name: x.name,
        description: x.description || "",
        quantity: n(x.quantity),
        unit: x.unit || "pcs",
        price: n(x.price),
        total: n(x.quantity) * n(x.price)
      })),
      materialCost: n(bom.materialCost),
      markupRate: n(bom.markupRate),
      markup: n(bom.markup),
      labor: n(bom.labor),
      transport: n(bom.transport),
      total: n(bom.total),
      pricingVerified: true
    };

    quotations.unshift(record);

    try {
      localStorage.setItem(QUOTE_KEY, JSON.stringify(quotations));
    } catch {
      quotations.shift();
      alert("Unable to save quotation. Check your device storage.");
      return;
    }

    preview(record);
    render();
  }

  function documentHtml(q) {
    const rows = q.items.map(x => `
      <tr>
        <td>${esc(x.name)}<br><small>${esc(x.description)}</small></td>
        <td>${x.quantity}</td>
        <td>${esc(x.unit)}</td>
        <td>${money(x.price)}</td>
        <td>${money(x.total)}</td>
      </tr>`).join("");

    return `
      <div class="quote-document">
        <header class="quote-brand">
          <img src="lirod-logo.png" alt="LiRod Solar Power">
          <div><h1>LiRod Solar Power</h1>
          <p>POWER YOUR HOME. SAVE MORE. GO SOLAR!</p></div>
        </header>

        <h2>PROJECT QUOTATION</h2>
        <p><b>Quotation No.:</b> ${esc(q.number)}<br>
        <b>Date:</b> ${new Date(q.date).toLocaleDateString("en-PH")}<br>
        <b>Valid for:</b> ${q.validity} days</p>

        <h3>Prepared for</h3>
        <p><b>${esc(q.customer)}</b><br>
        ${esc(q.address)}<br>${esc(q.phone)}<br>${esc(q.email)}</p>

        <p><b>Project:</b> ${esc(q.projectName)}<br>
        <b>Installation location:</b> ${esc(q.location)}</p>

        <h3>Bill of Materials and Scope</h3>
        <table>
          <thead><tr><th>Description</th><th>Qty</th>
          <th>Unit</th><th>Unit Price</th><th>Amount</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="quote-totals">
          <p>Equipment subtotal: <b>${money(q.materialCost)}</b></p>
          <p>Equipment markup (${q.markupRate}%): <b>${money(q.markup)}</b></p>
          <p>Installation labor: <b>${money(q.labor)}</b></p>
          <p>Transportation: <b>${money(q.transport)}</b></p>
          <h2>Total Quotation: ${money(q.total)}</h2>
        </div>

        <h3>Terms and Conditions</h3>
        <p><b>Payment terms:</b> ${esc(q.payment || "To be agreed in writing.")}</p>
        <p><b>Installation timeline:</b> ${esc(q.timeline || "To be confirmed.")}</p>
        <p><b>Warranty:</b> ${esc(q.warranty || "To be specified in the final agreement.")}</p>
        <p>This quotation is valid for ${q.validity} days from the date shown, subject to written confirmation and equipment availability.</p>
        ${q.notes ? `<p><b>Additional notes:</b> ${esc(q.notes)}</p>` : ""}

        <p class="quote-disclaimer">This quotation is based on the saved BOM and its supplier pricing verification. Final scope, site conditions, utility requirements and equipment availability must be confirmed before contract and installation.</p>

        <div class="quote-signatures">
          <div>Prepared by: __________________________</div>
          <div>Customer acceptance: __________________________</div>
          <div>Date: __________________</div>
        </div>
      </div>`;
  }

  function preview(q) {
    currentQuote = q;
    $("quotationPreviewContent").innerHTML = documentHtml(q);
    $("quotationPreview").hidden = false;
    $("quotationPreview").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function printQuotation() {
    if (!currentQuote) {
      alert("Create or open a quotation first.");
      return;
    }

    const w = window.open("about:blank", "_blank");
    if (!w) {
      alert("Safari blocked the print window. Allow pop-ups for this site.");
      return;
    }

    w.document.open();
    w.document.write(`
      <!doctype html><html><head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${esc(currentQuote.number)}</title>
      <style>
        body{font-family:Arial,sans-serif;color:#20343d;margin:28px;line-height:1.45}
        .quote-document{max-width:900px;margin:auto}
        .quote-brand{display:flex;align-items:center;gap:16px;border-bottom:3px solid #174b42;padding-bottom:14px}
        .quote-brand img{width:78px;height:78px;object-fit:contain}
        .quote-brand h1,h2,h3{color:#174b42}
        .quote-brand h1{margin:0}
        .quote-brand p{margin:3px 0;font-size:12px}
        table{width:100%;border-collapse:collapse;margin:14px 0}
        th,td{border:1px solid #ccd8d4;padding:8px;text-align:left;vertical-align:top}
        th{background:#edf4ef}
        .quote-totals{margin-left:auto;max-width:360px}
        .quote-totals p{display:flex;justify-content:space-between;gap:20px}
        .quote-totals h2{border-top:2px solid #174b42;padding-top:12px}
        .quote-disclaimer{font-size:11px;color:#596b68;margin-top:24px}
        .quote-signatures{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:45px;font-size:12px}
        @page{size:auto;margin:14mm}
        @media print{body{margin:0}}
      </style></head><body>
      ${documentHtml(currentQuote)}
      <script>
        window.onload=()=>{
          const img=document.querySelector(".quote-brand img");
          if(img&&!img.complete){
            img.onload=()=>window.print();
            img.onerror=()=>window.print();
          } else { window.print(); }
        };
      <\/script>
      </body></html>`);
    w.document.close();
  }

  root.innerHTML = `
    <div class="page-heading">
      <div><p class="eyebrow">SALES · APP-002</p>
      <h1>Professional Quotations</h1>
      <p class="muted">Create quotations from BOMs with verified supplier pricing.</p></div>
    </div>

    <div class="panel">
      <h2>1. Select a completed BOM</h2>
      <label>Pricing-verified BOM<select id="quotationBom"></select></label>
      <div id="quotationBomStatus"></div>
    </div>

    <div class="panel">
      <h2>2. Customer details</h2>
      <div class="fields">
        <label>Customer / Company name *
          <input id="quoteCustomer" required maxlength="120" placeholder="Customer full name">
        </label>
        <label>Contact number
          <input id="quotePhone" maxlength="40" placeholder="+63">
        </label>
        <label>Email address
          <input id="quoteEmail" type="email" maxlength="120" placeholder="customer@example.com">
        </label>
        <label>Billing / project address
          <input id="quoteAddress" maxlength="240" placeholder="Street, barangay, city">
        </label>
      </div>
    </div>

    <div class="panel">
      <h2>3. Quotation terms</h2>
      <div class="fields">
        <label>Validity (days)
          <input id="quoteValidity" type="number" min="1" max="365" value="15">
        </label>
        <label>Installation timeline
          <input id="quoteTimeline" maxlength="180" placeholder="To be agreed after site confirmation">
        </label>
      </div>
      <label>Payment terms<textarea id="quotePayment" rows="2"></textarea></label>
      <label>Warranty terms<textarea id="quoteWarranty" rows="2"></textarea></label>
      <label>Additional notes<textarea id="quoteNotes" rows="2"></textarea></label>
      <button class="primary" id="createQuotation" type="button">Create Customer Quotation</button>
    </div>

    <div class="panel" id="quotationPreview" hidden>
      <div class="section-title">
        <div><h2>Quotation Preview</h2>
        <p class="muted">Review before printing or saving as PDF.</p></div>
        <button class="primary" id="printQuotation" type="button">Print / Save PDF</button>
      </div>
      <div id="quotationPreviewContent"></div>
    </div>

    <div class="section-title"><div><h2>Saved quotations</h2>
    <p class="muted">Stored locally on this device.</p></div></div>
    <div class="records" id="quotationRecords"></div>
  `;

  $("createQuotation").addEventListener("click", createQuotation);
  $("printQuotation").addEventListener("click", printQuotation);

  render();
})();
