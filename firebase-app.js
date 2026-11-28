/* ==========================================================================
   1. FIREBASE INITIALIZATION
   ========================================================================== */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  update,
  remove,
  push
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBz2mez39Yczg2Okvthb-XF7oZfamYES70",
  authDomain: "jod-rent-management.firebaseapp.com",
  databaseURL: "https://jod-rent-management-default-rtdb.firebaseio.com",
  projectId: "jod-rent-management",
  storageBucket: "jod-rent-management.firebasestorage.app",
  messagingSenderId: "640222236775",
  appId: "1:640222236775:web:843a93cdbc5c8ab94444c2",
  measurementId: "G-HJ806RRZQS"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

/* ==========================================================================
   2. CENTERED CUSTOM POPUP MODAL SYSTEM
   ========================================================================== */
let modalBackdropEl = null;

function ensureModalDOM() {
  if (modalBackdropEl) return modalBackdropEl;

  modalBackdropEl = document.createElement("div");
  modalBackdropEl.id = "jodCustomModal";
  modalBackdropEl.className = "jod-modal-backdrop";
  modalBackdropEl.setAttribute("role", "dialog");
  modalBackdropEl.setAttribute("aria-modal", "true");
  modalBackdropEl.innerHTML = `
    <div class="jod-modal-card">
      <div class="jod-modal-icon" id="jodModalIcon">✦</div>
      <h3 class="jod-modal-title" id="jodModalTitle">Notice</h3>
      <p class="jod-modal-message" id="jodModalMessage"></p>
      <div class="jod-modal-actions" id="jodModalActions"></div>
    </div>
  `;
  document.body.appendChild(modalBackdropEl);
  return modalBackdropEl;
}

function showPopup({
  title = "JOD RENT MANAGEMENT",
  message = "",
  variant = "info",
  confirmText = "OK",
  cancelText = null
}) {
  return new Promise((resolve) => {
    const backdrop = ensureModalDOM();
    const iconEl = document.getElementById("jodModalIcon");
    const titleEl = document.getElementById("jodModalTitle");
    const msgEl = document.getElementById("jodModalMessage");
    const actionsEl = document.getElementById("jodModalActions");

    iconEl.className = "jod-modal-icon";
    if (variant === "success") {
      iconEl.classList.add("is-success");
      iconEl.textContent = "✓";
    } else if (variant === "danger") {
      iconEl.classList.add("is-danger");
      iconEl.textContent = "!";
    } else {
      iconEl.textContent = "✦";
    }

    titleEl.textContent = title;
    msgEl.textContent = message;
    actionsEl.innerHTML = "";

    const closeModal = (result) => {
      backdrop.classList.remove("is-open");
      backdrop.onclick = null;
      document.removeEventListener("keydown", handleEsc);
      setTimeout(() => resolve(result), 180);
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal(false);
    };
    document.addEventListener("keydown", handleEsc);

    if (cancelText) {
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-outline";
      cancelBtn.textContent = cancelText;
      cancelBtn.onclick = () => closeModal(false);
      actionsEl.appendChild(cancelBtn);
    }

    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = `btn ${variant === "danger" ? "btn-danger" : "btn-primary"}`;
    okBtn.textContent = confirmText;
    okBtn.onclick = () => closeModal(true);
    actionsEl.appendChild(okBtn);

    backdrop.onclick = (e) => {
      if (e.target === backdrop) closeModal(false);
    };

    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      okBtn.focus();
    });
  });
}

function showAlertModal(message, title = "JOD RENT MANAGEMENT", variant = "info") {
  return showPopup({ title, message, variant, confirmText: "OK" });
}

function showConfirmModal(message, title = "Confirm Action", variant = "info", confirmText = "Confirm") {
  return showPopup({
    title,
    message,
    variant,
    confirmText,
    cancelText: "Cancel"
  });
}

/* ==========================================================================
   3. SLIDE-OUT GLASS SIDEBAR DRAWER
   ========================================================================== */
function ensureSidebarDOM() {
  if (document.getElementById("jodSidebarBackdrop")) return;

  const currentPage = document.body.dataset.page || "dashboard";
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "🏠", href: "index.html" },
    { id: "add-tenant", label: "Add Room", icon: "➕", href: "add-tenant.html" },
    { id: "calendar", label: "Calendar", icon: "📅", href: "calendar.html" },
    { id: "history", label: "History", icon: "🕒", href: "history.html" },
    { id: "settings", label: "Settings", icon: "⚙️", href: "settings.html" }
  ];

  const backdrop = document.createElement("div");
  backdrop.id = "jodSidebarBackdrop";
  backdrop.className = "jod-sidebar-backdrop";
  backdrop.setAttribute("aria-hidden", "true");

  backdrop.innerHTML = `
    <aside class="jod-sidebar" role="navigation" aria-label="Primary Sidebar">
      <div>
        <div class="sidebar-brand-box">
          <div class="brand">
            <div class="brand-logo">JR</div>
            <div>
              <div class="brand-title">JOD RENT</div>
              <span class="brand-sub">Management Suite</span>
            </div>
          </div>
          <button type="button" id="closeSidebarBtn" class="sidebar-close-btn" aria-label="Close Menu">✕</button>
        </div>

        <div class="sidebar-section-label">Navigation</div>
        <nav class="sidebar-nav-list">
          ${navItems
            .map(
              (item) => `
            <a href="${item.href}" class="sidebar-link ${currentPage === item.id ? "active" : ""}">
              <span class="sidebar-link-icon">${item.icon}</span>
              <span>${item.label}</span>
            </a>
          `
            )
            .join("")}
        </nav>
      </div>

      <div class="sidebar-footer">
        <span>JOD RENT MANAGEMENT</span>
        <span>v1.2</span>
      </div>
    </aside>
  `;

  document.body.appendChild(backdrop);

  const openSidebar = () => backdrop.classList.add("is-open");
  const closeSidebar = () => backdrop.classList.remove("is-open");

  document.querySelectorAll("[data-sidebar-toggle]").forEach((btn) => {
    btn.addEventListener("click", openSidebar);
  });

  document.getElementById("closeSidebarBtn").addEventListener("click", closeSidebar);

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeSidebar();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
      closeSidebar();
    }
  });
}

/* ==========================================================================
   4. CORE UTILITIES (BILLING, PAYMENT STATUS, CYCLE ALERTS, IMAGE COMPRESSION)
   ========================================================================== */
let unitRate = 8;

function getPaymentFlags(tenant) {
  const rentPaid = !!tenant.rentPaid;
  const billPaid = typeof tenant.billPaid === "boolean" ? tenant.billPaid : false;
  return { rentPaid, billPaid };
}

function computeBilling(tenant) {
  const last = Number(tenant.lastReading) || 0;
  const latest = Number(tenant.latestReading) || 0;
  const units = Math.max(0, latest - last);
  const electricityCost = units * unitRate;
  const baseRent = Number(tenant.rent) || 0;
  const totalPayable = baseRent + electricityCost;

  const { rentPaid, billPaid } = getPaymentFlags(tenant);
  const dueRentAmount = rentPaid ? 0 : baseRent;
  const dueBillAmount = billPaid ? 0 : electricityCost;
  const collectedRentAmount = rentPaid ? baseRent : 0;
  const collectedBillAmount = billPaid ? electricityCost : 0;
  const totalPendingAmount = dueRentAmount + dueBillAmount;
  const totalCollectedAmount = collectedRentAmount + collectedBillAmount;
  const allSettled = rentPaid && billPaid;

  return {
    units,
    electricityCost,
    baseRent,
    totalPayable,
    rentPaid,
    billPaid,
    dueRentAmount,
    dueBillAmount,
    collectedRentAmount,
    collectedBillAmount,
    totalPendingAmount,
    totalCollectedAmount,
    allSettled
  };
}

function getBillingCycleAlert(cycleDay) {
  const today = new Date().getDate();
  const target = Number(cycleDay) || 1;
  let daysRemaining = target - today;
  if (daysRemaining < 0) daysRemaining += 30;
  if (daysRemaining === 0) return "Billing Cycle Due Today";
  if (daysRemaining <= 3) return `Cycle Resets in ${daysRemaining} Day${daysRemaining > 1 ? "s" : ""} (Day ${target})`;
  return null;
}

function compressAadhaarImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 850;
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function fetchUnitRate() {
  try {
    const snap = await get(ref(db, "jodRent/settings"));
    if (snap.exists() && snap.val().unitRate) {
      unitRate = Number(snap.val().unitRate);
    }
  } catch (error) {
    console.warn("Falling back to default unit rate:", error);
  }
}

/* ==========================================================================
   5. PAGE ROUTER
   ========================================================================== */
const activePage = document.body.dataset.page;

(async function bootstrap() {
  ensureSidebarDOM();
  await fetchUnitRate();
  if (activePage === "dashboard") initDashboard();
  if (activePage === "add-tenant") initTenantForm();
  if (activePage === "tenant-detail") initTenantDetail();
  if (activePage === "history") initHistory();
  if (activePage === "calendar") initCalendar();
  if (activePage === "settings") initSettings();
})();

/* ==========================================================================
   6. DASHBOARD CONTROLLER (index.html)
   ========================================================================== */
function initDashboard() {
  const gridEl = document.getElementById("roomsGrid");
  const searchEl = document.getElementById("searchInput");
  let tenantsCache = [];
  let activeFilter = "all";

  onValue(ref(db, "jodRent/tenants"), (snapshot) => {
    const raw = snapshot.val() || {};
    tenantsCache = Object.values(raw).sort((a, b) =>
      String(a.roomNo).localeCompare(String(b.roomNo), undefined, { numeric: true })
    );
    updateKPIs(tenantsCache);
    renderCards();
  });

  function updateKPIs(list) {
    let pendingAmount = 0;
    let collectedAmount = 0;
    let unsettledRooms = 0;

    list.forEach((tenant) => {
      const bill = computeBilling(tenant);
      pendingAmount += bill.totalPendingAmount;
      collectedAmount += bill.totalCollectedAmount;
      if (!bill.allSettled) {
        unsettledRooms++;
      }
    });

    document.getElementById("kpiTotalRooms").textContent = list.length;
    document.getElementById("kpiRoomStatus").textContent = `${unsettledRooms} Unsettled • ${list.length - unsettledRooms} Settled`;
    document.getElementById("kpiPendingAmount").textContent = `₹${pendingAmount.toLocaleString("en-IN")}`;
    document.getElementById("kpiCollectedAmount").textContent = `₹${collectedAmount.toLocaleString("en-IN")}`;
  }

  function renderCards() {
    const query = searchEl.value.toLowerCase().trim();
    const filtered = tenantsCache.filter((t) => {
      const bill = computeBilling(t);
      const matchesQuery =
        String(t.roomNo).toLowerCase().includes(query) ||
        String(t.name).toLowerCase().includes(query) ||
        String(t.phone).includes(query);
      if (!matchesQuery) return false;
      if (activeFilter === "pending") return !bill.allSettled;
      if (activeFilter === "paid") return bill.allSettled;
      return true;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = `<div class="empty-state">No tenant records found. Open the sidebar menu and tap <strong>Add Room</strong> to register a tenant.</div>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((t, index) => {
        const {
          units,
          electricityCost,
          totalPayable,
          rentPaid,
          billPaid,
          allSettled
        } = computeBilling(t);
        const cycleAlert = getBillingCycleAlert(t.cycleDate);

        return `
        <a href="tenant-detail.html?id=${encodeURIComponent(t.id)}" class="tenant-card" style="animation-delay:${index * 0.04}s">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Phone: ${t.phone} • Cycle: Day ${t.cycleDate}</div>
              </div>
              <span class="badge ${allSettled ? "badge-paid" : "badge-pending"}">
                ${allSettled ? "All Paid" : "Due"}
              </span>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <span class="badge ${rentPaid ? "badge-paid" : "badge-pending"}">
                Rent: ${rentPaid ? "Paid" : "Pending"}
              </span>
              <span class="badge ${billPaid ? "badge-paid" : "badge-pending"}">
                E-Bill: ${billPaid ? "Paid" : "Pending"}
              </span>
            </div>

            ${cycleAlert ? `<span class="badge badge-alert">${cycleAlert}</span>` : ""}
          </div>

          <div class="metrics-strip">
            <div class="metric-item">
              <span>Base Rent</span>
              <strong>₹${t.rent}</strong>
            </div>
            <div class="metric-item">
              <span>E-Bill (${units} U)</span>
              <strong>₹${electricityCost}</strong>
            </div>
            <div class="metric-item">
              <span>Total Bill</span>
              <strong style="color:var(--accent)">₹${totalPayable}</strong>
            </div>
          </div>
        </a>`;
      })
      .join("");
  }

  searchEl.addEventListener("input", renderCards);
  document.querySelectorAll(".chip-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderCards();
    });
  });
}

/* ==========================================================================
   7. ADD / EDIT TENANT CONTROLLER (add-tenant.html)
   ========================================================================== */
async function initTenantForm() {
  const params = new URLSearchParams(window.location.search);
  const editId = params.get("edit");
  const form = document.getElementById("tenantForm");
  const photoInput = document.getElementById("aadhaarPhoto");
  const previewImg = document.getElementById("aadhaarPreview");
  const liveCalcEl = document.getElementById("liveBillPreview");
  let aadhaarPhotoData = "";

  function updateLivePreview() {
    const previewData = computeBilling({
      lastReading: document.getElementById("lastReading").value,
      latestReading: document.getElementById("latestReading").value,
      rent: document.getElementById("rent").value
    });
    liveCalcEl.textContent = `${previewData.units} Units (₹${previewData.electricityCost}) + ₹${previewData.baseRent} Rent = ₹${previewData.totalPayable} Total`;
  }

  ["lastReading", "latestReading", "rent"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateLivePreview);
  });

  if (editId) {
    document.getElementById("headerTitle").textContent = "Edit Tenant Record";
    const snap = await get(ref(db, `jodRent/tenants/${editId}`));
    if (snap.exists()) {
      const t = snap.val();
      const { rentPaid, billPaid } = getPaymentFlags(t);
      document.getElementById("roomNo").value = t.roomNo || "";
      document.getElementById("tenantName").value = t.name || "";
      document.getElementById("phone").value = t.phone || "";
      document.getElementById("aadhaarNo").value = t.aadhaarNo || "";
      document.getElementById("lastReading").value = t.lastReading || 0;
      document.getElementById("latestReading").value = t.latestReading || 0;
      document.getElementById("rent").value = t.rent || "";
      document.getElementById("cycleDate").value = t.cycleDate || 1;
      document.getElementById("rentPaid").value = rentPaid ? "true" : "false";
      document.getElementById("billPaid").value = billPaid ? "true" : "false";
      if (t.aadhaarPhoto) {
        aadhaarPhotoData = t.aadhaarPhoto;
        previewImg.src = t.aadhaarPhoto;
        previewImg.style.display = "block";
      }
    }
  }
  updateLivePreview();

  photoInput.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    aadhaarPhotoData = await compressAadhaarImage(file);
    previewImg.src = aadhaarPhotoData;
    previewImg.style.display = "block";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitBtn = document.getElementById("saveTenantBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Syncing to Firebase...";

    const id = editId || "room_" + Date.now();
    const record = {
      id,
      roomNo: document.getElementById("roomNo").value.trim(),
      name: document.getElementById("tenantName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      aadhaarNo: document.getElementById("aadhaarNo").value.trim(),
      aadhaarPhoto: aadhaarPhotoData,
      lastReading: Number(document.getElementById("lastReading").value) || 0,
      latestReading: Number(document.getElementById("latestReading").value) || 0,
      rent: Number(document.getElementById("rent").value) || 0,
      cycleDate: Number(document.getElementById("cycleDate").value) || 1,
      rentPaid: document.getElementById("rentPaid").value === "true",
      billPaid: document.getElementById("billPaid").value === "true",
      updatedAt: Date.now()
    };

    try {
      await set(ref(db, `jodRent/tenants/${id}`), record);
      await showAlertModal(
        editId ? "Tenant record updated in Firebase." : "New tenant registered successfully.",
        "Saved",
        "success"
      );
      window.location.href = "index.html";
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Save Tenant Record";
      await showAlertModal("Could not save record: " + err.message, "Sync Error", "danger");
    }
  });
}

/* ==========================================================================
   8. TENANT DETAIL CONTROLLER (tenant-detail.html)
   ========================================================================== */
function initTenantDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    window.location.href = "index.html";
    return;
  }

  const wrapper = document.getElementById("detailWrapper");
  let revealAadhaar = false;
  let latestTenantData = null;
  let isNavigatingAway = false;

  function renderDetailView(t) {
    latestTenantData = t;
    const {
      units,
      electricityCost,
      totalPayable,
      rentPaid,
      billPaid,
      allSettled
    } = computeBilling(t);

    const fullAadhaar = String(t.aadhaarNo || "Not Provided");
    const maskedAadhaar =
      fullAadhaar.length >= 4 ? "XXXX-XXXX-" + fullAadhaar.slice(-4) : fullAadhaar;

    const whatsappText = encodeURIComponent(
      `*JOD RENT MANAGEMENT - Monthly Rent & E-Bill Statement*\n` +
      `Room No: *${t.roomNo}*\n` +
      `Tenant: ${t.name}\n` +
      `Billing Cycle: Day ${t.cycleDate} of every month\n` +
      `Meter Reading: ${t.lastReading} → ${t.latestReading} (*${units} Units* @ ₹${unitRate}/unit = ₹${electricityCost})\n` +
      `Base Room Rent: ₹${t.rent} (${rentPaid ? "Paid" : "Pending"})\n` +
      `Electricity Bill: ₹${electricityCost} (${billPaid ? "Paid" : "Pending"})\n` +
      `*Total Combined Bill: ₹${totalPayable}*`
    );

    wrapper.innerHTML = `
      <div class="glass-panel animate-in">
        <div class="card-header">
          <div>
            <span class="room-tag">Room ${t.roomNo}</span>
            <h2 class="tenant-name" style="font-size:1.35rem;">${t.name}</h2>
            <p class="tenant-sub">Phone: ${t.phone} • Billing Cycle: Day ${t.cycleDate}</p>
          </div>
          <span class="badge ${allSettled ? "badge-paid" : "badge-pending"}">
            ${allSettled ? "All Paid" : "Due"}
          </span>
        </div>

        <div class="metrics-strip">
          <div class="metric-item">
            <span>Last Reading</span>
            <strong>${t.lastReading}</strong>
          </div>
          <div class="metric-item">
            <span>Latest Reading</span>
            <strong>${t.latestReading}</strong>
          </div>
          <div class="metric-item">
            <span>Consumed</span>
            <strong>${units} Units</strong>
          </div>
        </div>

        <div class="metrics-strip" style="margin-top:10px;">
          <div class="metric-item">
            <span>Base Rent (${rentPaid ? "Paid" : "Due"})</span>
            <strong>₹${t.rent}</strong>
          </div>
          <div class="metric-item">
            <span>E-Bill (${billPaid ? "Paid" : "Due"})</span>
            <strong>₹${electricityCost}</strong>
          </div>
          <div class="metric-item">
            <span>Total Bill</span>
            <strong style="color:var(--accent);font-size:1rem;">₹${totalPayable}</strong>
          </div>
        </div>

        <div class="btn-row" style="margin-top:16px;">
          <button id="toggleRentBtn" class="btn ${rentPaid ? "btn-outline" : "btn-success"}">
            ${rentPaid ? "Rent Paid ✓ (Undo)" : "Mark Rent Paid"}
          </button>
          <button id="toggleBillBtn" class="btn ${billPaid ? "btn-outline" : "btn-success"}">
            ${billPaid ? "E-Bill Paid ✓ (Undo)" : "Mark E-Bill Paid"}
          </button>
        </div>

        <button id="rolloverCycleBtn" class="btn btn-outline" style="margin-top:10px;">
          Start Next Month (Save to History & Reset)
        </button>
      </div>

      <div class="glass-panel animate-in" style="animation-delay:0.08s">
        <div class="section-title">
          <span>Aadhaar Identity Vault</span>
          <button id="toggleAadhaarBtn" class="chip-btn">Show / Hide</button>
        </div>
        <p id="aadhaarText" style="font-size:1.05rem;letter-spacing:1.2px;font-weight:700;">
          ${revealAadhaar ? fullAadhaar : maskedAadhaar}
        </p>
        ${
          t.aadhaarPhoto
            ? `<img src="${t.aadhaarPhoto}" style="width:100%;border-radius:14px;margin-top:12px;border:1px solid var(--border);" alt="Aadhaar Document" />`
            : `<p class="tenant-sub" style="margin-top:8px;">No Aadhaar photo attached.</p>`
        }
      </div>

      <div class="btn-row" style="margin-bottom:12px;">
        <a href="tel:${t.phone}" class="btn btn-outline">Call Tenant</a>
        <a href="https://wa.me/91${t.phone.replace(/\D/g, "").slice(-10)}?text=${whatsappText}" target="_blank" class="btn btn-success">WhatsApp Slip</a>
      </div>

      <div class="btn-row">
        <a href="add-tenant.html?edit=${encodeURIComponent(t.id)}" class="btn btn-primary">Edit Details</a>
        <button id="deleteTenantBtn" class="btn btn-danger">Delete Room</button>
      </div>
    `;

    document.getElementById("toggleRentBtn").onclick = async () => {
      const currentFlags = getPaymentFlags(latestTenantData);
      const nextRentPaid = !currentFlags.rentPaid;
      await update(ref(db, `jodRent/tenants/${id}`), {
        rentPaid: nextRentPaid,
        billPaid: currentFlags.billPaid
      });
      await showAlertModal(
        nextRentPaid ? "Room Rent marked as Paid. E-Bill status stayed independent." : "Room Rent marked as Pending.",
        "Rent Status Updated",
        "success"
      );
    };

    document.getElementById("toggleBillBtn").onclick = async () => {
      const currentFlags = getPaymentFlags(latestTenantData);
      const nextBillPaid = !currentFlags.billPaid;
      await update(ref(db, `jodRent/tenants/${id}`), {
        billPaid: nextBillPaid,
        rentPaid: currentFlags.rentPaid
      });
      await showAlertModal(
        nextBillPaid ? "Electricity Bill marked as Paid. Rent status stayed independent." : "Electricity Bill marked as Pending.",
        "E-Bill Status Updated",
        "success"
      );
    };

    document.getElementById("rolloverCycleBtn").onclick = async () => {
      const current = latestTenantData;
      const confirmed = await showConfirmModal(
        "Current month's readings, rent, and payment status will be archived in History. Latest Reading will become Last Reading and both Rent & E-Bill will reset to Pending.",
        "Start Next Billing Cycle?",
        "info",
        "Archive & Start"
      );
      if (!confirmed) return;

      const bill = computeBilling(current);
      const historyEntry = {
        tenantId: current.id,
        roomNo: current.roomNo,
        name: current.name,
        phone: current.phone,
        cycleDate: Number(current.cycleDate) || 1,
        lastReading: Number(current.lastReading) || 0,
        latestReading: Number(current.latestReading) || 0,
        units: bill.units,
        unitRate,
        rent: bill.baseRent,
        electricityCost: bill.electricityCost,
        totalPayable: bill.totalPayable,
        rentPaid: bill.rentPaid,
        billPaid: bill.billPaid,
        archivedAt: Date.now()
      };

      await push(ref(db, "jodRent/history"), historyEntry);
      await update(ref(db, `jodRent/tenants/${id}`), {
        lastReading: Number(current.latestReading) || 0,
        rentPaid: false,
        billPaid: false,
        updatedAt: Date.now()
      });

      await showAlertModal("Previous month saved to History and next cycle started.", "Cycle Archived", "success");
    };

    document.getElementById("toggleAadhaarBtn").onclick = () => {
      revealAadhaar = !revealAadhaar;
      document.getElementById("aadhaarText").textContent = revealAadhaar
        ? fullAadhaar
        : maskedAadhaar;
    };

    document.getElementById("deleteTenantBtn").onclick = async () => {
      const current = latestTenantData;
      const confirmed = await showConfirmModal(
        `Permanently remove Room ${current.roomNo} (${current.name}) and its meter history?`,
        "Delete Tenant Record?",
        "danger",
        "Delete"
      );
      if (!confirmed) return;

      isNavigatingAway = true;
      await remove(ref(db, `jodRent/tenants/${id}`));
      await showAlertModal("Tenant record deleted.", "Deleted", "success");
      window.location.href = "index.html";
    };
  }

  onValue(ref(db, `jodRent/tenants/${id}`), (snapshot) => {
    if (isNavigatingAway) return;
    if (!snapshot.exists()) {
      wrapper.innerHTML = `<div class="empty-state">Tenant record not found.</div>`;
      return;
    }
    renderDetailView(snapshot.val());
  });
}

/* ==========================================================================
   9. BILLING HISTORY CONTROLLER (history.html)
   ========================================================================== */
function initHistory() {
  const listEl = document.getElementById("historyList");
  const searchEl = document.getElementById("historySearchInput");
  let historyRecords = [];
  let activeFilter = "all";

  onValue(ref(db, "jodRent/history"), (snapshot) => {
    const raw = snapshot.val() || {};
    historyRecords = Object.entries(raw)
      .map(([key, val]) => ({ historyId: key, ...val }))
      .sort((a, b) => (b.archivedAt || 0) - (a.archivedAt || 0));
    renderHistory();
  });

  function renderHistory() {
    const q = searchEl.value.toLowerCase().trim();
    const filtered = historyRecords.filter((item) => {
      const settled = !!(item.rentPaid && item.billPaid);
      if (activeFilter === "settled" && !settled) return false;
      if (activeFilter === "unsettled" && settled) return false;
      if (!q) return true;
      return (
        String(item.roomNo || "").toLowerCase().includes(q) ||
        String(item.name || "").toLowerCase().includes(q) ||
        String(item.cycleDate || "").includes(q)
      );
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No archived billing history found yet. Use <strong>Start Next Month</strong> on a room page to archive a cycle.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item, idx) => {
        const settled = !!(item.rentPaid && item.billPaid);
        const dateLabel = item.archivedAt
          ? new Date(item.archivedAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric"
            })
          : "Archived";

        return `
        <div class="tenant-card" style="animation-delay:${idx * 0.03}s">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${item.roomNo}</span>
                <div class="tenant-name">${item.name}</div>
                <div class="tenant-sub">Archived: ${dateLabel} • Cycle Day: ${item.cycleDate || 1}</div>
              </div>
              <span class="badge ${settled ? "badge-paid" : "badge-pending"}">
                ${settled ? "All Paid" : "Unsettled"}
              </span>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <span class="badge ${item.rentPaid ? "badge-paid" : "badge-pending"}">
                Rent: ${item.rentPaid ? "Paid" : "Pending"}
              </span>
              <span class="badge ${item.billPaid ? "badge-paid" : "badge-pending"}">
                E-Bill: ${item.billPaid ? "Paid" : "Pending"}
              </span>
            </div>
          </div>

          <div class="metrics-strip">
            <div class="metric-item">
              <span>Readings</span>
              <strong>${item.lastReading} → ${item.latestReading}</strong>
            </div>
            <div class="metric-item">
              <span>Units / E-Bill</span>
              <strong>${item.units} U (₹${item.electricityCost})</strong>
            </div>
            <div class="metric-item">
              <span>Rent / Total</span>
              <strong style="color:var(--accent)">₹${item.rent} / ₹${item.totalPayable}</strong>
            </div>
          </div>
        </div>`;
      })
      .join("");
  }

  searchEl.addEventListener("input", renderHistory);
  document.querySelectorAll(".chip-btn[data-history-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn[data-history-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.historyFilter;
      renderHistory();
    });
  });
}

/* ==========================================================================
   10. BILLING CYCLE CALENDAR CONTROLLER (calendar.html)
   ========================================================================== */
function initCalendar() {
  const monthTitleEl = document.getElementById("calendarMonthTitle");
  const gridEl = document.getElementById("calendarGrid");
  const selectedTitleEl = document.getElementById("selectedDayTitle");
  const selectedRoomsEl = document.getElementById("selectedDayRooms");

  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth(); // 0-indexed
  let selectedDay = now.getDate();
  let tenantsCache = [];

  onValue(ref(db, "jodRent/tenants"), (snapshot) => {
    const raw = snapshot.val() || {};
    tenantsCache = Object.values(raw).sort((a, b) =>
      String(a.roomNo).localeCompare(String(b.roomNo), undefined, { numeric: true })
    );
    renderCalendar();
    renderSelectedDayRooms();
  });

  function renderCalendar() {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const lastDayOfMonth = new Date(viewYear, viewMonth + 1, 0);
    const totalDays = lastDayOfMonth.getDate();
    const startWeekday = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)

    if (selectedDay > totalDays) {
      selectedDay = totalDays;
    }

    monthTitleEl.textContent = firstDayOfMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push(`<button type="button" class="cal-day-btn" disabled></button>`);
    }

    for (let day = 1; day <= totalDays; day++) {
      const matchingRooms = tenantsCache.filter((t) => Number(t.cycleDate) === day);
      const isToday =
        day === now.getDate() &&
        viewMonth === now.getMonth() &&
        viewYear === now.getFullYear();
      const isSelected = day === selectedDay;

      cells.push(`
        <button
          type="button"
          class="cal-day-btn ${matchingRooms.length > 0 ? "has-rooms" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}"
          data-cal-day="${day}"
        >
          <span class="cal-day-num">${day}</span>
          ${
            matchingRooms.length > 0
              ? `<span class="cal-room-dots">${matchingRooms.length} Rm</span>`
              : ""
          }
        </button>
      `);
    }

    gridEl.innerHTML = cells.join("");

    gridEl.querySelectorAll("[data-cal-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedDay = Number(btn.dataset.calDay);
        renderCalendar();
        renderSelectedDayRooms();
      });
    });
  }

  function renderSelectedDayRooms() {
    const labelDate = new Date(viewYear, viewMonth, selectedDay).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    selectedTitleEl.textContent = `Cycle Day ${selectedDay} (${labelDate})`;

    const dayRooms = tenantsCache.filter((t) => Number(t.cycleDate) === selectedDay);

    if (dayRooms.length === 0) {
      selectedRoomsEl.innerHTML = `<div class="empty-state" style="padding:20px 8px;">No rooms have their billing cycle set to Day ${selectedDay}.</div>`;
      return;
    }

    selectedRoomsEl.innerHTML = `<div class="rooms-grid">${dayRooms
      .map((t) => {
        const bill = computeBilling(t);
        return `
        <a href="tenant-detail.html?id=${encodeURIComponent(t.id)}" class="tenant-card">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Phone: ${t.phone}</div>
              </div>
              <span class="badge ${bill.allSettled ? "badge-paid" : "badge-pending"}">
                ${bill.allSettled ? "All Paid" : "Due"}
              </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <span class="badge ${bill.rentPaid ? "badge-paid" : "badge-pending"}">
                Rent: ${bill.rentPaid ? "Paid" : "Pending"}
              </span>
              <span class="badge ${bill.billPaid ? "badge-paid" : "badge-pending"}">
                E-Bill: ${bill.billPaid ? "Paid" : "Pending"}
              </span>
            </div>
          </div>
          <div class="metrics-strip">
            <div class="metric-item"><span>Rent</span><strong>₹${bill.baseRent}</strong></div>
            <div class="metric-item"><span>E-Bill</span><strong>₹${bill.electricityCost}</strong></div>
            <div class="metric-item"><span>Total</span><strong style="color:var(--accent)">₹${bill.totalPayable}</strong></div>
          </div>
        </a>`;
      })
      .join("")}</div>`;
  }

  document.getElementById("prevMonthBtn").addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    renderCalendar();
    renderSelectedDayRooms();
  });

  document.getElementById("nextMonthBtn").addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    renderCalendar();
    renderSelectedDayRooms();
  });
}

/* ==========================================================================
   11. SETTINGS & BACKUP CONTROLLER (settings.html)
   ========================================================================== */
function initSettings() {
  const rateInput = document.getElementById("unitRateInput");
  rateInput.value = unitRate;

  document.getElementById("saveRateBtn").onclick = async () => {
    const updatedRate = Number(rateInput.value) || 8;
    unitRate = updatedRate;
    await set(ref(db, "jodRent/settings"), { unitRate: updatedRate });
    await showAlertModal(
      `Electricity rate updated to ₹${updatedRate} per unit.`,
      "Settings Saved",
      "success"
    );
  };

  document.getElementById("exportJsonBtn").onclick = async () => {
    const snap = await get(ref(db, "jodRent"));
    const dataStr = JSON.stringify(snap.val() || {}, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `JOD-RENT-BACKUP-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    await showAlertModal("JSON backup file download started.", "Backup Exported", "success");
  };
}
