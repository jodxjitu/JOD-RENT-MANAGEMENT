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
   2. CENTERED CUSTOM POPUP & PROMPT MODAL SYSTEM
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
  cancelText = null,
  isPrompt = false,
  defaultValue = ""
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

    if (isPrompt) {
      msgEl.innerHTML = `
        <p style="margin-bottom:12px;">${message}</p>
        <input type="number" id="modalPromptInput" class="form-input" value="${defaultValue}" placeholder="Enter amount..." style="margin-top:4px;" />
      `;
    } else {
      msgEl.textContent = message;
    }

    actionsEl.innerHTML = "";

    const closeModal = (result) => {
      backdrop.classList.remove("is-open");
      backdrop.onclick = null;
      document.removeEventListener("keydown", handleEsc);
      setTimeout(() => resolve(result), 180);
    };

    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal(isPrompt ? null : false);
    };
    document.addEventListener("keydown", handleEsc);

    if (cancelText) {
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-outline";
      cancelBtn.textContent = cancelText;
      cancelBtn.onclick = () => closeModal(isPrompt ? null : false);
      actionsEl.appendChild(cancelBtn);
    }

    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = `btn ${variant === "danger" ? "btn-danger" : "btn-primary"}`;
    okBtn.textContent = confirmText;
    okBtn.onclick = () => {
      if (isPrompt) {
        const val = document.getElementById("modalPromptInput").value;
        closeModal(val);
      } else {
        closeModal(true);
      }
    };
    actionsEl.appendChild(okBtn);

    backdrop.onclick = (e) => {
      if (e.target === backdrop) closeModal(isPrompt ? null : false);
    };

    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      if (isPrompt) {
        const inputEl = document.getElementById("modalPromptInput");
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        }
      } else {
        okBtn.focus();
      }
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
    cancelText: "Cancel",
    isPrompt: false
  });
}

function showPromptModal({ title = "Input Required", message = "", defaultValue = "", confirmText = "Confirm" }) {
  return showPopup({
    title,
    message,
    variant: "info",
    confirmText,
    cancelText: "Cancel",
    isPrompt: true,
    defaultValue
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
    { id: "rent", label: "Rent Section", icon: "💵", href: "rent.html" },
    { id: "bills", label: "Electricity Bills", icon: "⚡", href: "bills.html" },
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
            <div class="brand-logo"><img src="logo.png" alt="JOD RENT Logo" /></div>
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
        <span>v2.0-MANUAL</span>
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
   4. DATE CYCLE & 100% MANUAL BILLING ENGINE
   ========================================================================== */
function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseIsoDate(isoStr) {
  if (!isoStr || typeof isoStr !== "string") return null;
  const parts = isoStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const dt = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function getTodayIso() {
  const now = new Date();
  return toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0));
}

function addOneCalendarMonth(startIso) {
  const base = parseIsoDate(startIso) || new Date();
  const targetYear = base.getFullYear();
  const targetMonth = base.getMonth() + 1;
  const desiredDay = base.getDate();
  const maxDaysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(desiredDay, maxDaysInTargetMonth);
  return toIsoDate(new Date(targetYear, targetMonth, clampedDay, 12, 0, 0));
}

function formatShortDate(isoStr) {
  const dt = parseIsoDate(isoStr);
  if (!dt) return isoStr || "N/A";
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getTenantCycleInfo(tenant) {
  const fallbackDay = Math.min(31, Math.max(1, Number(tenant.cycleDate) || 1));
  const now = new Date();
  const defaultStartIso =
    now.getDate() >= fallbackDay
      ? toIsoDate(new Date(now.getFullYear(), now.getMonth(), fallbackDay, 12, 0, 0))
      : toIsoDate(new Date(now.getFullYear(), now.getMonth() - 1, fallbackDay, 12, 0, 0));

  const startIso = tenant.cycleStartDate || defaultStartIso;
  const endIso = tenant.cycleEndDate || addOneCalendarMonth(startIso);
  const startDt = parseIsoDate(startIso);
  const endDt = parseIsoDate(endIso);
  const cycleDay = startDt ? startDt.getDate() : fallbackDay;

  const todayIso = getTodayIso();
  const todayDt = parseIsoDate(todayIso);
  const msPerDay = 1000 * 60 * 60 * 24;

  const daysFromStart = startDt && todayDt ? Math.round((todayDt - startDt) / msPerDay) : 0;
  const daysToEnd = endDt && todayDt ? Math.round((endDt - todayDt) / msPerDay) : 0;

  const isRentDueDateReached = daysFromStart >= 0;
  const isBillDueDateReached = daysToEnd <= 0;

  const rangeLabel = `${formatShortDate(startIso)} → ${formatShortDate(endIso)}`;

  let statusBadge = "";
  if (!isRentDueDateReached) {
    statusBadge = `Next Cycle Starts ${formatShortDate(startIso)}`;
  } else if (isBillDueDateReached) {
    statusBadge = `Month Completed • Manual E-Bill Due`;
  } else {
    statusBadge = `Active Cycle • Manual E-Bill Pending`;
  }

  return {
    cycleStartDate: startIso,
    cycleEndDate: endIso,
    cycleDay,
    rangeLabel,
    statusBadge,
    isRentDueDateReached,
    isBillDueDateReached,
    daysFromStart,
    daysToEnd
  };
}

let unitRate = 8; // Kept for reference if needed

function getPaymentFlags(tenant) {
  const rentPaid = !!tenant.rentPaid;
  const billPaid = typeof tenant.billPaid === "boolean" ? tenant.billPaid : false;
  return { rentPaid, billPaid };
}

/* 100% MANUAL BILLING: No auto math on readings, user provides electricityCost directly */
function computeBilling(tenant) {
  const baseRent = Number(tenant.rent) || 0;
  const manualElectricityCost = Number(tenant.electricityCost) || 0;
  
  const cycle = getTenantCycleInfo(tenant);
  const { rentPaid, billPaid } = getPaymentFlags(tenant);

  const isRentDueNow = cycle.isRentDueDateReached && !rentPaid;
  const isBillDueNow = cycle.isBillDueDateReached && !billPaid && manualElectricityCost > 0;
  
  const totalPayable = baseRent + manualElectricityCost;

  const dueRentAmount = isRentDueNow ? baseRent : 0;
  const dueBillAmount = isBillDueNow ? manualElectricityCost : 0;

  const collectedRentAmount = rentPaid ? baseRent : 0;
  const collectedBillAmount = billPaid ? manualElectricityCost : 0;

  const totalPendingAmount = dueRentAmount + dueBillAmount;
  const totalCollectedAmount = collectedRentAmount + collectedBillAmount;
  const allSettled = rentPaid && (billPaid || manualElectricityCost === 0);
  const hasAnyDueNow = isRentDueNow || isBillDueNow;

  return {
    units: tenant.units || 0,
    electricityCost: manualElectricityCost,
    baseRent,
    totalPayable,
    rentPaid,
    billPaid,
    isRentDueNow,
    isBillDueNow,
    hasAnyDueNow,
    dueRentAmount,
    dueBillAmount,
    collectedRentAmount,
    collectedBillAmount,
    totalPendingAmount,
    totalCollectedAmount,
    allSettled
  };
}

function compressDocumentImage(file) {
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
   6. PAGE ROUTER
   ========================================================================== */
const activePage = document.body.dataset.page;

(async function bootstrap() {
  ensureSidebarDOM();
  await fetchUnitRate();
  if (activePage === "dashboard") initDashboard();
  if (activePage === "rent") initRentSection();
  if (activePage === "bills") initBillsSection();
  if (activePage === "add-tenant") initTenantForm();
  if (activePage === "tenant-detail") initTenantDetail();
  if (activePage === "history") initHistory();
  if (activePage === "calendar") initCalendar();
  if (activePage === "settings") initSettings();
})();

/* ==========================================================================
   7. DASHBOARD CONTROLLER (index.html - SEPARATED RENT & E-BILL BOXES)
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
    let rentPending = 0;
    let rentCollected = 0;
    let rentDueRooms = 0;

    let billPending = 0;
    let billCollected = 0;
    let billDueRooms = 0;

    let anyDueRoomsCount = 0;

    list.forEach((tenant) => {
      const bill = computeBilling(tenant);

      // Separate Rent Totals
      rentPending += bill.dueRentAmount;
      rentCollected += bill.collectedRentAmount;
      if (bill.isRentDueNow) rentDueRooms++;

      // Separate Manual E-Bill Totals
      billPending += bill.dueBillAmount;
      billCollected += bill.collectedBillAmount;
      if (bill.isBillDueNow) billDueRooms++;

      if (bill.hasAnyDueNow) anyDueRoomsCount++;
    });

    document.getElementById("kpiTotalRooms").textContent = list.length;
    document.getElementById("kpiRoomStatus").textContent = `${anyDueRoomsCount} Due Now • ${list.length - anyDueRoomsCount} On Track`;

    document.getElementById("kpiRentPending").textContent = `₹${rentPending.toLocaleString("en-IN")}`;
    document.getElementById("kpiRentPendingSub").textContent = `${rentDueRooms} Room${rentDueRooms === 1 ? "" : "s"} Rent Due`;
    document.getElementById("kpiRentCollected").textContent = `₹${rentCollected.toLocaleString("en-IN")}`;

    document.getElementById("kpiBillPending").textContent = `₹${billPending.toLocaleString("en-IN")}`;
    document.getElementById("kpiBillPendingSub").textContent = `${billDueRooms} E-Bill${billDueRooms === 1 ? "" : "s"} Due`;
    document.getElementById("kpiBillCollected").textContent = `₹${billCollected.toLocaleString("en-IN")}`;
  }

  function renderCards() {
    const query = searchEl.value.toLowerCase().trim();
    const filtered = tenantsCache.filter((t) => {
      const bill = computeBilling(t);
      const cycle = getTenantCycleInfo(t);
      const matchesQuery =
        String(t.roomNo).toLowerCase().includes(query) ||
        String(t.name).toLowerCase().includes(query) ||
        String(t.phone).includes(query) ||
        cycle.rangeLabel.toLowerCase().includes(query);
      if (!matchesQuery) return false;
      if (activeFilter === "pending") return bill.hasAnyDueNow;
      if (activeFilter === "paid") return !bill.hasAnyDueNow;
      return true;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = `<div class="empty-state">No tenant records found. Open the sidebar menu and tap <strong>Add Room</strong> to register a tenant.</div>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((t, index) => {
        const {
          electricityCost,
          rentPaid,
          billPaid,
          isRentDueNow,
          isBillDueNow,
          hasAnyDueNow,
          allSettled
        } = computeBilling(t);
        const cycle = getTenantCycleInfo(t);

        const topBadgeText = allSettled ? "All Paid" : hasAnyDueNow ? "Due Now" : "On Track";
        const rentStatusLabel = rentPaid ? "Rent: Paid" : isRentDueNow ? "Rent: Due" : `Rent: Starts ${formatShortDate(cycle.cycleStartDate)}`;
        const billStatusLabel = billPaid ? "E-Bill: Paid" : electricityCost > 0 ? "E-Bill: Due" : "E-Bill: ₹0";

        return `
        <div class="tenant-card" style="animation-delay:${index * 0.04}s">
          <a href="tenant-detail.html?id=${encodeURIComponent(t.id)}" style="text-decoration:none;color:inherit;display:block;">
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Phone: ${t.phone} • Cycle: ${cycle.rangeLabel}</div>
              </div>
              <span class="badge ${hasAnyDueNow ? "badge-pending" : "badge-paid"}">
                ${topBadgeText}
              </span>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <span class="badge ${rentPaid ? "badge-paid" : isRentDueNow ? "badge-pending" : "badge-alert"}">
                ${rentStatusLabel}
              </span>
              <span class="badge ${billPaid ? "badge-paid" : isBillDueNow ? "badge-pending" : "badge-alert"}">
                ${billStatusLabel}
              </span>
            </div>
          </a>

          <!-- Separate Rent Box & Separate Manual E-Bill Box inside Card -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;">
            <div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid var(--border);">
              <div style="font-size:0.68rem;color:var(--text-muted);text-transform:uppercase;">Room Rent</div>
              <div style="font-size:1rem;font-weight:700;margin-top:2px;">₹${t.rent}</div>
              <a href="add-tenant.html?edit-rent=${encodeURIComponent(t.id)}" style="font-size:0.72rem;color:var(--accent);display:inline-block;margin-top:4px;">Edit Rent →</a>
            </div>

            <div style="padding:10px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid var(--border);">
              <div style="font-size:0.68rem;color:var(--text-muted);text-transform:uppercase;">Manual E-Bill</div>
              <div style="font-size:1rem;font-weight:700;color:var(--warning, #f59e0b);margin-top:2px;">₹${electricityCost}</div>
              <a href="add-tenant.html?edit-bill=${encodeURIComponent(t.id)}" style="font-size:0.72rem;color:var(--accent);display:inline-block;margin-top:4px;">Edit E-Bill →</a>
            </div>
          </div>
        </div>`;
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
   7B. DEDICATED RENT SECTION CONTROLLER (rent.html)
   ========================================================================== */
function initRentSection() {
  const listEl = document.getElementById("rentList");
  const searchEl = document.getElementById("rentSearchInput");
  let tenantsCache = [];
  let rentFilter = "all";

  onValue(ref(db, "jodRent/tenants"), (snapshot) => {
    const raw = snapshot.val() || {};
    tenantsCache = Object.values(raw).sort((a, b) =>
      String(a.roomNo).localeCompare(String(b.roomNo), undefined, { numeric: true })
    );
    updateRentKPIs(tenantsCache);
    renderRentCards();
  });

  function updateRentKPIs(list) {
    let pendingRent = 0;
    let collectedRent = 0;
    let totalRent = 0;
    let dueRooms = 0;
    let paidRooms = 0;

    list.forEach((t) => {
      const bill = computeBilling(t);
      totalRent += bill.baseRent;
      if (bill.rentPaid) {
        collectedRent += bill.baseRent;
        paidRooms++;
      } else if (bill.isRentDueNow) {
        pendingRent += bill.baseRent;
        dueRooms++;
      }
    });

    document.getElementById("rentPendingAmount").textContent = `₹${pendingRent.toLocaleString("en-IN")}`;
    document.getElementById("rentPendingCount").textContent = `${dueRooms} Room${dueRooms === 1 ? "" : "s"} Due Now`;
    document.getElementById("rentCollectedAmount").textContent = `₹${collectedRent.toLocaleString("en-IN")}`;
    document.getElementById("rentPaidCount").textContent = `${paidRooms} Room${paidRooms === 1 ? "" : "s"} Paid`;
    document.getElementById("rentTotalAmount").textContent = `₹${totalRent.toLocaleString("en-IN")}`;
  }

  function renderRentCards() {
    const q = searchEl.value.toLowerCase().trim();
    const filtered = tenantsCache.filter((t) => {
      const bill = computeBilling(t);
      const cycle = getTenantCycleInfo(t);
      if (rentFilter === "pending" && !bill.isRentDueNow) return false;
      if (rentFilter === "paid" && !bill.rentPaid) return false;
      if (!q) return true;
      return (
        String(t.roomNo).toLowerCase().includes(q) ||
        String(t.name).toLowerCase().includes(q) ||
        String(t.phone).includes(q) ||
        cycle.rangeLabel.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No rent records match this filter.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((t, idx) => {
        const bill = computeBilling(t);
        const cycle = getTenantCycleInfo(t);
        const badgeClass = bill.rentPaid ? "badge-paid" : bill.isRentDueNow ? "badge-pending" : "badge-alert";
        const badgeText = bill.rentPaid ? "Rent Paid" : bill.isRentDueNow ? "Rent Due" : `Starts ${formatShortDate(cycle.cycleStartDate)}`;

        return `
        <div class="tenant-card" style="animation-delay:${idx * 0.03}s">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Phone: ${t.phone} • Cycle: ${cycle.rangeLabel}</div>
              </div>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>

            <div class="metrics-strip">
              <div class="metric-item">
                <span>Monthly Rent</span>
                <strong style="color:var(--accent)">₹${Number(t.rent) || 0}</strong>
              </div>
              <div class="metric-item">
                <span>Rent Due From</span>
                <strong>${formatShortDate(cycle.cycleStartDate)}</strong>
              </div>
              <div class="metric-item">
                <span>Rent Status</span>
                <strong>${bill.rentPaid ? "Paid" : bill.isRentDueNow ? "Due Now" : "Upcoming"}</strong>
              </div>
            </div>
          </div>

          <div class="btn-row" style="margin-top:14px;">
            <button type="button" class="btn ${bill.rentPaid ? "btn-outline" : "btn-success"}" data-toggle-rent="${t.id}">
              ${bill.rentPaid ? "Mark Pending" : "Mark Rent Paid"}
            </button>
            <a href="tenant-detail.html?id=${encodeURIComponent(t.id)}" class="btn btn-outline">Room Details</a>
          </div>
        </div>`;
      })
      .join("");

    listEl.querySelectorAll("[data-toggle-rent]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tenantId = btn.dataset.toggleRent;
        const target = tenantsCache.find((x) => x.id === tenantId);
        if (!target) return;
        const nextVal = !getPaymentFlags(target).rentPaid;
        await update(ref(db, `jodRent/tenants/${tenantId}`), { rentPaid: nextVal });
        await showAlertModal(`Room ${target.roomNo} rent marked as ${nextVal ? "Paid" : "Pending"}.`, "Rent Updated", "success");
      });
    });
  }

  searchEl.addEventListener("input", renderRentCards);
  document.querySelectorAll(".chip-btn[data-rent-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn[data-rent-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      rentFilter = btn.dataset.rentFilter;
      renderRentCards();
    });
  });
}

/* ==========================================================================
   7C. DEDICATED ELECTRICITY BILLS CONTROLLER (bills.html - MANUAL WITH DATES)
   ========================================================================== */
function initBillsSection() {
  const listEl = document.getElementById("billsList");
  const searchEl = document.getElementById("billSearchInput");
  let tenantsCache = [];
  let billFilter = "all";

  document.getElementById("billRateLabel").textContent = `Mode: Manual Bill & Dates`;

  onValue(ref(db, "jodRent/tenants"), (snapshot) => {
    const raw = snapshot.val() || {};
    tenantsCache = Object.values(raw).sort((a, b) =>
      String(a.roomNo).localeCompare(String(b.roomNo), undefined, { numeric: true })
    );
    updateBillsKPIs(tenantsCache);
    renderBillCards();
  });

  function updateBillsKPIs(list) {
    let pendingBills = 0;
    let collectedBills = 0;
    let dueCount = 0;
    let paidCount = 0;

    list.forEach((t) => {
      const bill = computeBilling(t);
      if (bill.billPaid) {
        collectedBills += bill.electricityCost;
        paidCount++;
      } else if (bill.isBillDueNow) {
        pendingBills += bill.electricityCost;
        dueCount++;
      }
    });

    document.getElementById("billPendingAmount").textContent = `₹${pendingBills.toLocaleString("en-IN")}`;
    document.getElementById("billPendingCount").textContent = `${dueCount} Bill${dueCount === 1 ? "" : "s"} Due Now`;
    document.getElementById("billCollectedAmount").textContent = `₹${collectedBills.toLocaleString("en-IN")}`;
    document.getElementById("billPaidCount").textContent = `${paidCount} Bill${paidCount === 1 ? "" : "s"} Paid`;
    document.getElementById("billTotalUnits").textContent = `Manual`;
  }

  function renderBillCards() {
    const q = searchEl.value.toLowerCase().trim();
    const filtered = tenantsCache.filter((t) => {
      const bill = computeBilling(t);
      const cycle = getTenantCycleInfo(t);
      if (billFilter === "pending" && !bill.isBillDueNow) return false;
      if (billFilter === "paid" && !bill.billPaid) return false;
      if (!q) return true;
      return (
        String(t.roomNo).toLowerCase().includes(q) ||
        String(t.name).toLowerCase().includes(q) ||
        cycle.rangeLabel.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No manual electricity bill records match this filter.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((t, idx) => {
        const bill = computeBilling(t);
        const cycle = getTenantCycleInfo(t);
        const badgeClass = !cycle.isBillDueDateReached ? "badge-alert" : bill.billPaid ? "badge-paid" : "badge-pending";
        const badgeText = !cycle.isBillDueDateReached ? "Month Running" : bill.billPaid ? "E-Bill Paid" : "E-Bill Due";

        const prevDateStr = t.lastReadingDate ? formatShortDate(t.lastReadingDate) : "N/A";
        const latestDateStr = t.latestReadingDate ? formatShortDate(t.latestReadingDate) : formatShortDate(cycle.cycleEndDate);

        return `
        <div class="tenant-card" style="animation-delay:${idx * 0.03}s">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Manual Bill: ₹${bill.electricityCost} • ${cycle.rangeLabel}</div>
              </div>
              <span class="badge ${badgeClass}">${badgeText}</span>
            </div>

            <div class="metrics-strip">
              <div class="metric-item">
                <span>Previous (${prevDateStr})</span>
                <strong>${t.lastReading !== undefined ? t.lastReading : "—"}</strong>
              </div>
              <div class="metric-item">
                <span>Latest (${latestDateStr})</span>
                <strong>${t.latestReading !== undefined ? t.latestReading : "—"}</strong>
              </div>
              <div class="metric-item">
                <span>Bill Amount</span>
                <strong style="color:var(--accent)">₹${bill.electricityCost}</strong>
              </div>
            </div>
          </div>

          <div class="btn-row" style="margin-top:14px;">
            <button type="button" class="btn ${!cycle.isBillDueDateReached ? "btn-outline" : bill.billPaid ? "btn-outline" : "btn-success"}" data-toggle-bill="${t.id}" ${!cycle.isBillDueDateReached ? "disabled style='opacity:0.5;'" : ""}>
              ${!cycle.isBillDueDateReached ? "Month Running" : bill.billPaid ? "Mark Pending" : "Mark E-Bill Paid"}
            </button>
            <a href="add-tenant.html?edit-bill=${encodeURIComponent(t.id)}" class="btn btn-outline">Edit Readings & Dates</a>
          </div>
        </div>`;
      })
      .join("");

    listEl.querySelectorAll("[data-toggle-bill]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tenantId = btn.dataset.toggleBill;
        const target = tenantsCache.find((x) => x.id === tenantId);
        if (!target) return;
        const nextVal = !getPaymentFlags(target).billPaid;
        await update(ref(db, `jodRent/tenants/${tenantId}`), { billPaid: nextVal });
        await showAlertModal(`Room ${target.roomNo} electricity bill marked as ${nextVal ? "Paid" : "Pending"}.`, "E-Bill Updated", "success");
      });
    });
  }

  searchEl.addEventListener("input", renderBillCards);
  document.querySelectorAll(".chip-btn[data-bill-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn[data-bill-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      billFilter = btn.dataset.billFilter;
      renderBillCards();
    });
  });
}

/* ==========================================================================
   8. ADD / EDIT TENANT CONTROLLER (add-tenant.html - READINGS WITH DATES)
   ========================================================================== */
async function initTenantForm() {
  const params = new URLSearchParams(window.location.search);
  const editTenantId = params.get("edit");
  const editRentId = params.get("edit-rent");
  const editBillId = params.get("edit-bill");
  const activeEditId = editTenantId || editRentId || editBillId;
  const isNewTenant = !activeEditId;

  const form = document.getElementById("tenantForm");
  const photoInput = document.getElementById("aadhaarPhoto");
  const previewImg = document.getElementById("aadhaarPreview");
  const liveCalcEl = document.getElementById("liveBillPreview");
  const startDateInput = document.getElementById("cycleStartDate");
  const endDatePreviewEl = document.getElementById("cycleEndDatePreview");

  const sectionCycleInfo = document.getElementById("sectionCycleInfo");
  const sectionGeneral = document.getElementById("sectionGeneral");
  const sectionRentOnly = document.getElementById("sectionRentOnly");
  const sectionBillOnly = document.getElementById("sectionBillOnly");
  const formTitleEl = document.getElementById("headerTitle");

  const lastReadingLabel = document.getElementById("lastReadingLabel");
  const latestReadingGroup = document.getElementById("latestReadingGroup");
  const billStatusGroup = document.getElementById("billStatusGroup");
  const lastReadingInput = document.getElementById("lastReading");
  const latestReadingInput = document.getElementById("latestReading");

  let docPhotoData = "";

  if (editRentId) {
    formTitleEl.textContent = "Edit Room Rent Details";
    if (sectionCycleInfo) sectionCycleInfo.style.display = "none";
    if (sectionGeneral) sectionGeneral.style.display = "none";
    if (sectionBillOnly) sectionBillOnly.style.display = "none";
    if (sectionRentOnly) sectionRentOnly.style.display = "block";
  } else if (editBillId) {
    formTitleEl.textContent = "Edit Meter Readings, Dates & Bill";
    if (sectionCycleInfo) sectionCycleInfo.style.display = "none";
    if (sectionGeneral) sectionGeneral.style.display = "none";
    if (sectionRentOnly) sectionRentOnly.style.display = "none";
    if (sectionBillOnly) sectionBillOnly.style.display = "block";
    
    if (lastReadingLabel) lastReadingLabel.textContent = "Previous Reading & Date";
    if (latestReadingGroup) latestReadingGroup.style.display = "block";
    if (billStatusGroup) billStatusGroup.style.display = "block";
  } else if (isNewTenant) {
    formTitleEl.textContent = "Register New Tenant";
    if (sectionCycleInfo) sectionCycleInfo.style.display = "block";
    if (sectionGeneral) sectionGeneral.style.display = "block";
    if (sectionRentOnly) sectionRentOnly.style.display = "block";
    if (sectionBillOnly) sectionBillOnly.style.display = "block";
    if (lastReadingLabel) lastReadingLabel.textContent = "Starting Reading & Date";
    if (latestReadingGroup) latestReadingGroup.style.display = "none";
    if (billStatusGroup) billStatusGroup.style.display = "none";
  } else {
    formTitleEl.textContent = "Edit Tenant Profile";
    if (sectionCycleInfo) sectionCycleInfo.style.display = "block";
    if (sectionGeneral) sectionGeneral.style.display = "block";
    if (sectionRentOnly) sectionRentOnly.style.display = "block";
    if (sectionBillOnly) sectionBillOnly.style.display = "block";
  }

  function syncCycleEndPreview() {
    const startVal = startDateInput.value || getTodayIso();
    if (!startDateInput.value) {
      startDateInput.value = startVal;
    }
    const endVal = addOneCalendarMonth(startVal);
    if (endDatePreviewEl) {
      endDatePreviewEl.textContent = `Rent Due: ${formatShortDate(startVal)} • E-Bill Due: ${formatShortDate(endVal)}`;
    }
    return { startVal, endVal };
  }

  function updateLivePreview() {
    const manualBill = Number(document.getElementById("manualBillAmount") ? document.getElementById("manualBillAmount").value : 0) || 0;
    const baseRent = Number(document.getElementById("rent").value) || 0;
    if (liveCalcEl) {
      liveCalcEl.textContent = `Manual E-Bill: ₹${manualBill} + ₹${baseRent} Rent = ₹${baseRent + manualBill} Total`;
    }
  }

  startDateInput.addEventListener("change", syncCycleEndPreview);
  const rentInputEl = document.getElementById("rent");
  if (rentInputEl) rentInputEl.addEventListener("input", updateLivePreview);

  if (activeEditId) {
    const snap = await get(ref(db, `jodRent/tenants/${activeEditId}`));
    if (snap.exists()) {
      const t = snap.val();
      const { rentPaid, billPaid } = getPaymentFlags(t);
      const cycle = getTenantCycleInfo(t);

      document.getElementById("roomNo").value = t.roomNo || "";
      startDateInput.value = cycle.cycleStartDate;
      document.getElementById("tenantName").value = t.name || "";
      document.getElementById("phone").value = t.phone || "";
      document.getElementById("aadhaarNo").value = t.aadhaarNo || "";
      
      if (lastReadingInput) lastReadingInput.value = t.lastReading || 0;
      if (latestReadingInput) latestReadingInput.value = t.latestReading || 0;
      
      // Load dates if available, or fallback to cycle dates
      const prevDateEl = document.getElementById("lastReadingDate");
      const latestDateEl = document.getElementById("latestReadingDate");
      const manualBillEl = document.getElementById("manualBillAmount");

      if (prevDateEl) prevDateEl.value = t.lastReadingDate || cycle.cycleStartDate;
      if (latestDateEl) latestDateEl.value = t.latestReadingDate || cycle.cycleEndDate;
      if (manualBillEl) manualBillEl.value = t.electricityCost || 0;

      document.getElementById("rent").value = t.rent || "";
      document.getElementById("rentPaid").value = rentPaid ? "true" : "false";
      document.getElementById("billPaid").value = billPaid ? "true" : "false";

      if (t.aadhaarPhoto) {
        docPhotoData = t.aadhaarPhoto;
        previewImg.src = t.aadhaarPhoto;
        previewImg.style.display = "block";
      }
    }
  }

  syncCycleEndPreview();
  updateLivePreview();

  photoInput.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    docPhotoData = await compressDocumentImage(file);
    previewImg.src = docPhotoData;
    previewImg.style.display = "block";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitBtn = document.getElementById("saveTenantBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Syncing to Firebase...";

    const { startVal, endVal } = syncCycleEndPreview();
    const startDt = parseIsoDate(startVal) || new Date();
    const targetId = activeEditId || "room_" + Date.now();

    let existingData = {};
    if (activeEditId) {
      const existingSnap = await get(ref(db, `jodRent/tenants/${activeEditId}`));
      if (existingSnap.exists()) existingData = existingSnap.val();
    }

    let record = {};
    const manualAmount = Number(document.getElementById("manualBillAmount") ? document.getElementById("manualBillAmount").value : 0) || 0;
    const lReading = Number(lastReadingInput ? lastReadingInput.value : 0) || 0;
    const latReading = Number(latestReadingInput ? latestReadingInput.value : 0) || 0;
    
    const prevDateVal = document.getElementById("lastReadingDate") ? document.getElementById("lastReadingDate").value : startVal;
    const latestDateVal = document.getElementById("latestReadingDate") ? document.getElementById("latestReadingDate").value : endVal;

    if (editRentId) {
      record = {
        ...existingData,
        id: targetId,
        rent: Number(document.getElementById("rent").value) || 0,
        rentPaid: document.getElementById("rentPaid").value === "true",
        updatedAt: Date.now()
      };
    } else if (editBillId) {
      record = {
        ...existingData,
        id: targetId,
        lastReading: lReading,
        latestReading: latReading,
        lastReadingDate: prevDateVal,
        latestReadingDate: latestDateVal,
        electricityCost: manualAmount,
        billPaid: document.getElementById("billPaid").value === "true",
        updatedAt: Date.now()
      };
    } else if (isNewTenant) {
      record = {
        id: targetId,
        roomNo: document.getElementById("roomNo").value.trim(),
        cycleStartDate: startVal,
        cycleEndDate: endVal,
        cycleDate: startDt.getDate(),
        name: document.getElementById("tenantName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        aadhaarNo: document.getElementById("aadhaarNo").value.trim(),
        aadhaarPhoto: docPhotoData,
        lastReading: lReading,
        latestReading: lReading,
        lastReadingDate: startVal,
        latestReadingDate: startVal,
        electricityCost: manualAmount,
        rent: Number(document.getElementById("rent").value) || 0,
        rentPaid: document.getElementById("rentPaid").value === "true",
        billPaid: false,
        updatedAt: Date.now()
      };
    } else {
      record = {
        ...existingData,
        id: targetId,
        roomNo: document.getElementById("roomNo").value.trim(),
        cycleStartDate: startVal,
        cycleEndDate: endVal,
        cycleDate: startDt.getDate(),
        name: document.getElementById("tenantName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        aadhaarNo: document.getElementById("aadhaarNo").value.trim(),
        aadhaarPhoto: docPhotoData,
        lastReading: lReading,
        latestReading: latReading,
        lastReadingDate: prevDateVal,
        latestReadingDate: latestDateVal,
        electricityCost: manualAmount,
        rent: Number(document.getElementById("rent").value) || 0,
        rentPaid: document.getElementById("rentPaid").value === "true",
        billPaid: document.getElementById("billPaid").value === "true",
        updatedAt: Date.now()
      };
    }

    try {
      await set(ref(db, `jodRent/tenants/${targetId}`), record);
      await showAlertModal("Record successfully updated in Firebase.", "Saved", "success");
      window.location.href = editRentId ? "rent.html" : editBillId ? "bills.html" : "index.html";
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Save Record";
      await showAlertModal("Could not save record: " + err.message, "Sync Error", "danger");
    }
  });
}

/* ==========================================================================
   9. TENANT DETAIL CONTROLLER (tenant-detail.html - ROOM NUMBER HIGHLIGHTED)
   ========================================================================== */
function initTenantDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    window.location.href = "index.html";
    return;
  }

  const wrapper = document.getElementById("detailWrapper");
  let revealId = false;
  let latestTenantData = null;
  let isNavigatingAway = false;

  function renderDetailView(t) {
    latestTenantData = t;
    const {
      electricityCost,
      totalPayable,
      rentPaid,
      billPaid,
      isRentDueNow,
      isBillDueNow,
      hasAnyDueNow,
      allSettled
    } = computeBilling(t);
    const cycle = getTenantCycleInfo(t);

    const fullIdValue = String(t.aadhaarNo || "Not Provided");
    const maskedIdValue = fullIdValue.length >= 4 ? "XXXX-XXXX-" + fullIdValue.slice(-4) : fullIdValue;

    const prevDateStr = t.lastReadingDate ? formatShortDate(t.lastReadingDate) : "N/A";
    const latestDateStr = t.latestReadingDate ? formatShortDate(t.latestReadingDate) : formatShortDate(cycle.cycleEndDate);

    // WhatsApp slip strictly configured with exact Room Number and details
    const whatsappText = encodeURIComponent(
      `*JOD RENT MANAGEMENT - Monthly Statement*\n` +
      `🏠 *ROOM NUMBER: ${t.roomNo}*\n` +
      `👤 Tenant Name: ${t.name}\n` +
      `📅 Billing Period: *${cycle.rangeLabel}*\n` +
      `⚡ Readings: ${t.lastReading || 0} (${prevDateStr}) → ${t.latestReading || 0} (${latestDateStr})\n` +
      `💵 Base Room Rent: ₹${t.rent} (${rentPaid ? "Paid" : "Pending"})\n` +
      `💡 Electricity Bill: ₹${electricityCost} (${billPaid ? "Paid" : "Pending"})\n` +
      `*Total Payable for Room ${t.roomNo}: ₹${totalPayable}*`
    );

    wrapper.innerHTML = `
      <div class="glass-panel animate-in">
        <div class="card-header">
          <div>
            <span class="room-tag" style="font-size:0.9rem;padding:4px 10px;">Room ${t.roomNo}</span>
            <h2 class="tenant-name" style="font-size:1.35rem;margin-top:4px;">${t.name}</h2>
            <p class="tenant-sub">Phone: ${t.phone} • Period: ${cycle.rangeLabel}</p>
          </div>
          <span class="badge ${hasAnyDueNow ? "badge-pending" : "badge-paid"}">
            ${allSettled ? "All Paid" : hasAnyDueNow ? "Due Now" : "On Track"}
          </span>
        </div>

        ${cycle.statusBadge ? `<span class="badge ${hasAnyDueNow ? "badge-pending" : "badge-alert"}">${cycle.statusBadge}</span>` : ""}

        <div class="metrics-strip">
          <div class="metric-item">
            <span>Previous (${prevDateStr})</span>
            <strong>${t.lastReading || 0}</strong>
          </div>
          <div class="metric-item">
            <span>Latest (${latestDateStr})</span>
            <strong>${t.latestReading || 0}</strong>
          </div>
          <div class="metric-item">
            <span>Bill Amount</span>
            <strong style="color:var(--accent)">₹${electricityCost}</strong>
          </div>
        </div>

        <div class="metrics-strip" style="margin-top:10px;">
          <div class="metric-item">
            <span>Base Rent (${rentPaid ? "Paid" : "Due"})</span>
            <strong>₹${t.rent}</strong>
            <a href="add-tenant.html?edit-rent=${encodeURIComponent(t.id)}" style="font-size:0.7rem;color:var(--accent);display:block;margin-top:2px;">Edit Rent →</a>
          </div>
          <div class="metric-item">
            <span>Manual E-Bill (${cycle.isBillDueDateReached ? (billPaid ? "Paid" : "Due") : "Running"})</span>
            <strong>${cycle.isBillDueDateReached ? `₹${electricityCost}` : "₹0 (Running)"}</strong>
            <a href="add-tenant.html?edit-bill=${encodeURIComponent(t.id)}" style="font-size:0.7rem;color:var(--accent);display:block;margin-top:2px;">Edit Readings & Bill →</a>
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
          <button id="toggleBillBtn" class="btn ${!cycle.isBillDueDateReached ? "btn-outline" : billPaid ? "btn-outline" : "btn-success"}" ${!cycle.isBillDueDateReached ? "disabled style='opacity:0.5;'" : ""}>
            ${!cycle.isBillDueDateReached ? "Month Running" : billPaid ? "E-Bill Paid ✓ (Undo)" : "Mark E-Bill Paid"}
          </button>
        </div>

        <button id="rolloverCycleBtn" class="btn btn-outline" style="margin-top:10px;">
          Start Next Month (${formatShortDate(cycle.cycleEndDate)} → ${formatShortDate(addOneCalendarMonth(cycle.cycleEndDate))})
        </button>
      </div>

      <div class="glass-panel animate-in" style="animation-delay:0.08s">
        <div class="section-title">
          <span>Tenant ID Vault (Room ${t.roomNo})</span>
          <button id="toggleIdBtn" class="chip-btn">Show / Hide</button>
        </div>
        <p id="idNumberText" style="font-size:1.05rem;letter-spacing:1.2px;font-weight:700;">
          ${revealId ? fullIdValue : maskedIdValue}
        </p>
        ${
          t.aadhaarPhoto
            ? `<img src="${t.aadhaarPhoto}" style="width:100%;border-radius:14px;margin-top:12px;border:1px solid var(--border);" alt="Tenant ID Document" />`
            : `<p class="tenant-sub" style="margin-top:8px;">No ID document photo attached.</p>`
        }
      </div>

      <div class="btn-row" style="margin-bottom:12px;">
        <a href="tel:${t.phone}" class="btn btn-outline">Call Tenant</a>
        <a href="https://wa.me/91${t.phone.replace(/\D/g, "").slice(-10)}?text=${whatsappText}" target="_blank" class="btn btn-success">WhatsApp Slip (Room ${t.roomNo})</a>
      </div>

      <div class="btn-row">
        <a href="add-tenant.html?edit=${encodeURIComponent(t.id)}" class="btn btn-primary">Edit Full Profile</a>
        <button id="deleteTenantBtn" class="btn btn-danger">Delete Room ${t.roomNo}</button>
      </div>
    `;

    document.getElementById("toggleRentBtn").onclick = async () => {
      const currentFlags = getPaymentFlags(latestTenantData);
      const nextRentPaid = !currentFlags.rentPaid;
      await update(ref(db, `jodRent/tenants/${id}`), {
        rentPaid: nextRentPaid,
        billPaid: currentFlags.billPaid
      });
      await showAlertModal(`Room ${t.roomNo} rent marked as ${nextRentPaid ? "Paid" : "Pending"}.`, "Rent Updated", "success");
    };

    document.getElementById("toggleBillBtn").onclick = async () => {
      if (!cycle.isBillDueDateReached) return;
      const currentFlags = getPaymentFlags(latestTenantData);
      const nextBillPaid = !currentFlags.billPaid;
      await update(ref(db, `jodRent/tenants/${id}`), {
        billPaid: nextBillPaid,
        rentPaid: currentFlags.rentPaid
      });
      await showAlertModal(`Room ${t.roomNo} electricity bill marked as ${nextBillPaid ? "Paid" : "Pending"}.`, "E-Bill Updated", "success");
    };

    document.getElementById("rolloverCycleBtn").onclick = async () => {
      const current = latestTenantData;
      const activeCycle = getTenantCycleInfo(current);
      
      const manualBillInput = await showPromptModal({
        title: `Room ${current.roomNo} — Close Cycle`,
        message: `Enter final manual E-Bill amount (₹) for Room ${current.roomNo} (${activeCycle.rangeLabel}):`,
        defaultValue: current.electricityCost || 0,
        confirmText: "Archive & Start Next"
      });

      if (manualBillInput === null) return;

      const newManualBill = Number(manualBillInput);
      if (Number.isNaN(newManualBill)) {
        await showAlertModal("Please enter a valid numeric amount.", "Invalid Input", "danger");
        return;
      }

      const nextStartIso = activeCycle.cycleEndDate;
      const nextEndIso = addOneCalendarMonth(nextStartIso);
      const nextStartDt = parseIsoDate(nextStartIso) || new Date();

      const baseRent = Number(current.rent) || 0;
      const totalPayable = baseRent + newManualBill;
      const { rentPaid, billPaid } = getPaymentFlags(current);

      const archiveDateObj = parseIsoDate(activeCycle.cycleEndDate) || new Date();
      const archivedAtTimestamp = archiveDateObj.getTime();

      const historyEntry = {
        tenantId: current.id,
        roomNo: current.roomNo,
        name: current.name,
        phone: current.phone,
        cycleStartDate: activeCycle.cycleStartDate,
        cycleEndDate: activeCycle.cycleEndDate,
        cycleRangeLabel: activeCycle.rangeLabel,
        cycleDate: activeCycle.cycleDay,
        lastReading: current.lastReading || 0,
        latestReading: current.latestReading || 0,
        lastReadingDate: current.lastReadingDate || activeCycle.cycleStartDate,
        latestReadingDate: current.latestReadingDate || activeCycle.cycleEndDate,
        electricityCost: newManualBill,
        rent: baseRent,
        totalPayable: totalPayable,
        rentPaid: rentPaid,
        billPaid: billPaid,
        archivedAt: archivedAtTimestamp
      };

      await push(ref(db, "jodRent/history"), historyEntry);
      
      await update(ref(db, `jodRent/tenants/${id}`), {
        cycleStartDate: nextStartIso,
        cycleEndDate: nextEndIso,
        cycleDate: nextStartDt.getDate(),
        lastReading: current.latestReading || 0,
        latestReading: current.latestReading || 0,
        lastReadingDate: nextStartIso,
        latestReadingDate: nextStartIso,
        electricityCost: 0,
        rentPaid: false,
        billPaid: false,
        updatedAt: Date.now()
      });

      await showAlertModal(`Room ${current.roomNo} cycle archived with E-Bill ₹${newManualBill}. New cycle started.`, "Cycle Archived", "success");
    };

    document.getElementById("toggleIdBtn").onclick = () => {
      revealId = !revealId;
      document.getElementById("idNumberText").textContent = revealId ? fullIdValue : maskedIdValue;
    };

    document.getElementById("deleteTenantBtn").onclick = async () => {
      const current = latestTenantData;
      const confirmed = await showConfirmModal(`Permanently remove Room ${current.roomNo} (${current.name}) and all its data?`, "Delete Room Record?", "danger", "Delete");
      if (!confirmed) return;

      isNavigatingAway = true;
      await remove(ref(db, `jodRent/tenants/${id}`));
      await showAlertModal(`Room ${current.roomNo} deleted.`, "Deleted", "success");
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
   10. BILLING HISTORY CONTROLLER (history.html)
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
      const periodText = item.cycleRangeLabel || "";
      return (
        String(item.roomNo || "").toLowerCase().includes(q) ||
        String(item.name || "").toLowerCase().includes(q) ||
        periodText.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state">No archived history found yet.</div>`;
      return;
    }

    listEl.innerHTML = filtered
      .map((item, idx) => {
        const settled = !!(item.rentPaid && item.billPaid);
        const periodLabel = item.cycleRangeLabel || "Billing Cycle";

        return `
        <div class="tenant-card" style="animation-delay:${idx * 0.03}s">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${item.roomNo}</span>
                <div class="tenant-name">${item.name}</div>
                <div class="tenant-sub">Period: ${periodLabel}</div>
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
              <span>Manual E-Bill</span>
              <strong>₹${item.electricityCost || 0}</strong>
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
   11. BILLING CYCLE CALENDAR CONTROLLER (calendar.html)
   ========================================================================== */
function initCalendar() {
  const monthTitleEl = document.getElementById("calendarMonthTitle");
  const gridEl = document.getElementById("calendarGrid");
  const selectedTitleEl = document.getElementById("selectedDayTitle");
  const selectedRoomsEl = document.getElementById("selectedDayRooms");

  const now = new Date();
  let viewYear = now.getFullYear();
  let viewMonth = now.getMonth();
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

  function getRoomsForCalendarDate(year, monthIndex, day) {
    const cellIso = toIsoDate(new Date(year, monthIndex, day, 12, 0, 0));
    const matches = [];

    tenantsCache.forEach((t) => {
      const cycle = getTenantCycleInfo(t);
      if (cycle.cycleStartDate === cellIso) {
        matches.push({ tenant: t, cycle, role: "Rent Due (Start)" });
      }
      if (cycle.cycleEndDate === cellIso) {
        matches.push({ tenant: t, cycle, role: "E-Bill Due (End)" });
      }
    });

    return matches;
  }

  function renderCalendar() {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const lastDayOfMonth = new Date(viewYear, viewMonth + 1, 0);
    const totalDays = lastDayOfMonth.getDate();
    const startWeekday = firstDayOfMonth.getDay();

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
      const matching = getRoomsForCalendarDate(viewYear, viewMonth, day);
      const isToday =
        day === now.getDate() &&
        viewMonth === now.getMonth() &&
        viewYear === viewManager.getFullYear?.() ? now.getFullYear() : now.getFullYear();
      const isSelected = day === selectedDay;

      cells.push(`
        <button
          type="button"
          class="cal-day-btn ${matching.length > 0 ? "has-rooms" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}"
          data-cal-day="${day}"
        >
          <span class="cal-day-num">${day}</span>
          ${
            matching.length > 0
              ? `<span class="cal-room-dots">${matching.length} Rm</span>`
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
    selectedTitleEl.textContent = `${labelDate} — Schedule`;

    const dayEntries = getRoomsForCalendarDate(viewYear, viewMonth, selectedDay);

    if (dayEntries.length === 0) {
      selectedRoomsEl.innerHTML = `<div class="empty-state" style="padding:20px 8px;">No milestones on ${labelDate}.</div>`;
      return;
    }

    selectedRoomsEl.innerHTML = `<div class="rooms-grid">${dayEntries
      .map(({ tenant: t, cycle, role }) => {
        const bill = computeBilling(t);
        return `
        <a href="tenant-detail.html?id=${encodeURIComponent(t.id)}" class="tenant-card">
          <div>
            <div class="card-header">
              <div>
                <span class="room-tag">Room ${t.roomNo} • ${role}</span>
                <div class="tenant-name">${t.name}</div>
                <div class="tenant-sub">Period: ${cycle.rangeLabel}</div>
              </div>
              <span class="badge ${bill.hasAnyDueNow ? "badge-pending" : "badge-paid"}">
                ${bill.allSettled ? "All Paid" : bill.hasAnyDueNow ? "Due Now" : "On Track"}
              </span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <span class="badge ${bill.rentPaid ? "badge-paid" : bill.isRentDueNow ? "badge-pending" : "badge-alert"}">
                Rent: ${bill.rentPaid ? "Paid" : "Due"}
              </span>
              <span class="badge ${!cycle.isBillDueDateReached ? "badge-alert" : bill.billPaid ? "badge-paid" : "badge-pending"}">
                E-Bill: ${!cycle.isBillDueDateReached ? "Running" : bill.billPaid ? "Paid" : "Due"}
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
   12. SETTINGS & BACKUP CONTROLLER (settings.html)
   ========================================================================== */
function initSettings() {
  const rateInput = document.getElementById("unitRateInput");
  rateInput.value = unitRate;

  document.getElementById("saveRateBtn").onclick = async () => {
    const updatedRate = Number(rateInput.value) || 8;
    unitRate = updatedRate;
    await set(ref(db, "jodRent/settings"), { unitRate: updatedRate });
    await showAlertModal(`Unit rate updated.`, "Settings Saved", "success");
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
