document.addEventListener("DOMContentLoaded", () => {
  const loginSection = document.getElementById("loginSection");
  const loginForm = document.getElementById("loginForm");
  const adminPassword = document.getElementById("adminPassword");
  const loginError = document.getElementById("loginError");
  const loginSubmitBtn = document.getElementById("loginSubmitBtn");
  const loginCard = document.querySelector(".login-card");

  const dashboardSection = document.getElementById("dashboardSection");
  const logoutBtn = document.getElementById("logoutBtn");
  
  const metricTotal = document.getElementById("metricTotal");
  const metricItr = document.getElementById("metricItr");
  const metricGst = document.getElementById("metricGst");
  const metricReg = document.getElementById("metricReg");
  const metricOther = document.getElementById("metricOther");

  const searchInput = document.getElementById("searchInput");
  const filterSelect = document.getElementById("filterSelect");

  const tableBody = document.getElementById("tableBody");
  const enquiriesTable = document.getElementById("enquiriesTable");
  const tableLoading = document.getElementById("tableLoading");
  const tableEmpty = document.getElementById("tableEmpty");

  const detailDrawer = document.getElementById("detailDrawer");
  const drawerOverlay = document.getElementById("drawerOverlay");
  const closeDrawerBtn = document.getElementById("closeDrawerBtn");

  const drawerDate = document.getElementById("drawerDate");
  const drawerName = document.getElementById("drawerName");
  const drawerPhone = document.getElementById("drawerPhone");
  const drawerEmail = document.getElementById("drawerEmail");
  const drawerService = document.getElementById("drawerService");
  const drawerMessage = document.getElementById("drawerMessage");

  const drawerCallBtn = document.getElementById("drawerCallBtn");
  const drawerWaBtn = document.getElementById("drawerWaBtn");
  const drawerMailBtn = document.getElementById("drawerMailBtn");
  const drawerDeleteBtn = document.getElementById("drawerDeleteBtn");

  const deleteAllBtn = document.getElementById("deleteAllBtn");

  const confirmModal = document.getElementById("confirmModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalMessage = document.getElementById("modalMessage");
  const modalCancelBtn = document.getElementById("modalCancelBtn");
  const modalConfirmBtn = document.getElementById("modalConfirmBtn");

  let enquiriesData = [];
  let filteredData = [];
  let readLeads = JSON.parse(localStorage.getItem("admin_read_leads") || "[]");
  let activeDrawerItem = null;
  let confirmCallback = null;
  let lastFocusedDrawerTrigger = null;
  let lastFocusedModalTrigger = null;

  const exportCsvBtn = document.getElementById("exportCsvBtn");

  // 1. Initial State: Check for existing session token
  const savedToken = sessionStorage.getItem("admin_session_token");
  if (savedToken) {
    authenticateAndLoad(savedToken);
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", exportToCsv);
  }

  if (deleteAllBtn) {
    deleteAllBtn.addEventListener("click", promptDeleteAll);
  }

  if (drawerDeleteBtn) {
    drawerDeleteBtn.addEventListener("click", () => {
      if (activeDrawerItem) {
        promptDeleteSingle(activeDrawerItem);
      }
    });
  }

  if (modalCancelBtn) {
    modalCancelBtn.addEventListener("click", closeConfirmModal);
  }

  if (modalConfirmBtn) {
    modalConfirmBtn.addEventListener("click", () => {
      const cb = confirmCallback;
      closeConfirmModal();
      if (typeof cb === "function") {
        cb();
      }
    });
  }

  if (confirmModal) {
    confirmModal.addEventListener("click", (e) => {
      if (e.target === confirmModal) {
        closeConfirmModal();
      }
    });
  }

  // 2. Login Form Handler
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const enteredPassword = adminPassword.value.trim();
      if (!enteredPassword) {
        showLoginError("Please enter an access key.");
        return;
      }
      authenticateAndLoad(enteredPassword);
    });
  }

  // 3. Authenticate and Load Data
  function authenticateAndLoad(password) {
    if (loginSubmitBtn) {
      loginSubmitBtn.disabled = true;
      loginSubmitBtn.querySelector("span").textContent = "Verifying...";
    }

    const sheetUrl = (typeof siteData !== "undefined") ? siteData.googleSheetsUrl : "";
    const isUrlConfigured = sheetUrl && sheetUrl !== "YOUR_GOOGLE_SHEETS_WEB_APP_URL" && sheetUrl !== "";
    
    if (!isUrlConfigured) {
      setTimeout(() => {
        showLoginError("Database URL is not configured. Please add your googleSheetsUrl inside data/config.js.");
        triggerLoginShake();
        resetLoginButton();
      }, 500);
      return;
    }

    // Call doPost of Google Apps Script with action: "fetch" (avoids password in URL query string)
    fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        action: "fetch",
        p: password
      })
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then(response => {
        if (response.result === "unauthorized") {
          showLoginError("Invalid access key. Please try again.");
          triggerLoginShake();
          sessionStorage.removeItem("admin_session_token");
        } else if (response.result === "success") {
          // Store session token locally
          sessionStorage.setItem("admin_session_token", password);
          
          // Switch Views
          loginSection.classList.add("hidden");
          dashboardSection.classList.remove("hidden");
          logoutBtn.classList.remove("hidden");

          // Initialize Dashboard
          enquiriesData = response.data || [];
          // Standardize Google Sheets keys to match client rendering keys
          enquiriesData.forEach(item => {
            item.from_name = item.from_name || item.name || "";
            item.from_phone = item.from_phone || item.phone || "";
            item.from_email = item.from_email || item.email || "";
            item.service_required = item.service_required || item.service || "";
          });
          // Sort reverse chronological (newest first) by timestamp column
          enquiriesData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
          
          filteredData = [...enquiriesData];
          
          initializeFilters();
          calculateMetrics();
          renderTable();
        } else {
          showLoginError("Error connecting to database: " + (response.message || "Unknown error"));
        }
      })
      .catch(err => {
        console.error("Fetch error:", err);
        showLoginError("Network connection failed. Verify Apps Script Web App deployment settings.");
      })
      .finally(() => {
        resetLoginButton();
      });
  }

  // Helper: Display Login Error
  function showLoginError(message) {
    if (loginError) {
      loginError.textContent = message;
    }
  }

  // Helper: Reset Login Button State
  function resetLoginButton() {
    if (loginSubmitBtn) {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.querySelector("span").textContent = "Unlock Dashboard";
    }
  }

  // Helper: Trigger Card Shake on Error
  function triggerLoginShake() {
    if (loginCard) {
      loginCard.classList.add("shake");
      setTimeout(() => {
        loginCard.classList.remove("shake");
      }, 400);
      adminPassword.value = "";
      adminPassword.focus();
    }
  }

  // 4. Logout Action
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("admin_session_token");
      enquiriesData = [];
      filteredData = [];
      
      loginSection.classList.remove("hidden");
      dashboardSection.classList.add("hidden");
      logoutBtn.classList.add("hidden");
      
      if (adminPassword) {
        adminPassword.value = "";
        adminPassword.focus();
      }
      showLoginError("");
    });
  }

  // 5. Initialize Category Dropdown Filter
  function initializeFilters() {
    if (!filterSelect) return;
    
    // Keep only the first option ("All Services")
    filterSelect.innerHTML = `<option value="">All Services</option>`;
    
    if (typeof siteData !== "undefined" && siteData.services) {
      siteData.services.forEach(service => {
        const opt = document.createElement("option");
        opt.value = service.title;
        opt.textContent = service.title;
        filterSelect.appendChild(opt);
      });
      // Add 'Other / Not sure' option
      const otherOpt = document.createElement("option");
      otherOpt.value = "Other / Not sure";
      otherOpt.textContent = "Other / Not sure";
      filterSelect.appendChild(otherOpt);
    }
  }

  // 6. Calculate Metrics (Total, ITR, GST, Registration, Other)
  function calculateMetrics() {
    if (!metricTotal) return;
    
    let itrCount = 0;
    let gstCount = 0;
    let regCount = 0;
    let otherCount = 0;

    enquiriesData.forEach(item => {
      const s = (item.service_required || item.service || "").toLowerCase();
      if (s.includes("itr") || s.includes("income tax")) {
        itrCount++;
      } else if (s.includes("gst")) {
        gstCount++;
      } else if (s.includes("registration") || s.includes("company")) {
        regCount++;
      } else {
        otherCount++;
      }
    });

    // Staggered counting animation
    animateValue(metricTotal, 0, enquiriesData.length, 1200);
    setTimeout(() => animateValue(metricItr, 0, itrCount, 1000), 100);
    setTimeout(() => animateValue(metricGst, 0, gstCount, 1000), 200);
    setTimeout(() => animateValue(metricReg, 0, regCount, 1000), 300);
    if (metricOther) {
      setTimeout(() => animateValue(metricOther, 0, otherCount, 1000), 400);
    }
  }

  // Count animation helper with easeOutExpo deceleration curve
  function animateValue(el, start, end, duration) {
    if (!el) return;
    if (start === end || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = end;
      return;
    }
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const val = Math.floor(easeProgress * (end - start) + start);
      el.textContent = val;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = end;
      }
    };
    window.requestAnimationFrame(step);
  }

  // 7. Render Data Table
  function renderTable() {
    tableLoading.classList.add("hidden");
    
    if (filteredData.length === 0) {
      enquiriesTable.classList.add("hidden");
      tableEmpty.classList.remove("hidden");
      return;
    }

    tableEmpty.classList.add("hidden");
    enquiriesTable.classList.remove("hidden");
    tableBody.innerHTML = "";

    filteredData.forEach((item) => {
      const tr = document.createElement("tr");
      tr.tabIndex = 0;
      tr.setAttribute("aria-label", `View enquiry from ${item.from_name || "client"}`);
      
      // Date formatting: e.g. "13 Jul, 10:30 AM"
      const dateObj = new Date(item.timestamp);
      let dateString = "Invalid Date";
      if (!isNaN(dateObj)) {
        const options = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true };
        dateString = dateObj.toLocaleDateString("en-IN", options);
      }

      const isRead = readLeads.includes(item.timestamp);
      const statusCell = isRead 
        ? `<span class="status-badge read">Reviewed</span>` 
        : `<span class="status-badge">New</span>`;
      const deleteAriaLabel = escapeHtml(`Delete enquiry for ${item.from_name || "client"}`);

      tr.innerHTML = `
        <td>${statusCell}</td>
        <td class="table-date-col">${escapeHtml(dateString)}</td>
        <td class="table-name-col">${escapeHtml(item.from_name)}</td>
        <td class="hide-small-mobile">${escapeHtml(item.from_phone)}</td>
        <td><span class="table-tag-badge">${escapeHtml(item.service_required || item.service)}</span></td>
        <td class="hide-mobile">${escapeHtml(item.from_email || "-")}</td>
        <td class="text-right">
          <button class="row-delete-btn" title="Delete Record" aria-label="${deleteAriaLabel}" type="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </td>
      `;

      tr.addEventListener("click", () => {
        openDrawer(item, dateString, tr);
      });

      tr.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDrawer(item, dateString, tr);
        }
      });

      const rowDeleteBtn = tr.querySelector(".row-delete-btn");
      if (rowDeleteBtn) {
        rowDeleteBtn.addEventListener("click", (e) => {
          e.stopPropagation(); // Prevent drawer from opening
          promptDeleteSingle(item, rowDeleteBtn);
        });
      }

      tableBody.appendChild(tr);
    });
  }

  // Helper: Prevent HTML injection
  function escapeHtml(str) {
    if (!str) return "";
    return str.toString()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // 8. Filter and Search Input Event Listeners
  if (searchInput) {
    searchInput.addEventListener("input", performSearchAndFilter);
  }
  if (filterSelect) {
    filterSelect.addEventListener("change", performSearchAndFilter);
  }

  function performSearchAndFilter() {
    const query = searchInput.value.trim().toLowerCase();
    const serviceFilter = filterSelect.value;

    filteredData = enquiriesData.filter(item => {
      const matchesSearch = (
        (item.from_name || "").toLowerCase().includes(query) ||
        (item.from_phone || "").toLowerCase().includes(query) ||
        (item.from_email || "").toLowerCase().includes(query) ||
        (item.message || "").toLowerCase().includes(query)
      );

      const matchesService = !serviceFilter || (item.service_required || item.service) === serviceFilter;

      return matchesSearch && matchesService;
    });

    renderTable();
  }

  // 9. Side Drawer Operations
  function openDrawer(item, formattedDate, triggerEl = null) {
    lastFocusedDrawerTrigger = triggerEl || document.activeElement;
    activeDrawerItem = item;
    drawerDate.textContent = formattedDate;
    drawerName.textContent = item.from_name;
    drawerPhone.textContent = item.from_phone;
    drawerEmail.textContent = item.from_email || "Not provided";
    drawerService.textContent = item.service_required || item.service;
    drawerMessage.textContent = item.message || "(No message details provided)";

    // Actions configuration
    drawerCallBtn.href = `tel:${item.from_phone.replace(/\s+/g, "")}`;
    
    const waText = encodeURIComponent(`Hello ${item.from_name}, this is Negi Tax Consultant. We have received your enquiry regarding ${item.service_required || item.service} and would like to connect.`);
    drawerWaBtn.href = `https://wa.me/${item.from_phone.replace(/\D/g, "")}?text=${waText}`;
    
    drawerMailBtn.href = item.from_email 
      ? `mailto:${item.from_email}?subject=Re: Enquiry for ${encodeURIComponent(item.service_required || item.service)}`
      : "#";

    if (!item.from_email) {
      drawerMailBtn.style.opacity = "0.5";
      drawerMailBtn.style.pointerEvents = "none";
    } else {
      drawerMailBtn.style.opacity = "1";
      drawerMailBtn.style.pointerEvents = "auto";
    }

    // Set up click-to-copy fields
    setupClipboardCopy(drawerName, item.from_name, "Client name copied!");
    setupClipboardCopy(drawerPhone, item.from_phone, "Phone number copied!");
    if (item.from_email) {
      setupClipboardCopy(drawerEmail, item.from_email, "Email address copied!");
    } else {
      drawerEmail.onclick = null;
      drawerEmail.style.cursor = "default";
      drawerEmail.title = "";
    }

    // Mark as reviewed
    if (!readLeads.includes(item.timestamp)) {
      readLeads.push(item.timestamp);
      localStorage.setItem("admin_read_leads", JSON.stringify(readLeads));
      performSearchAndFilter(); // Trigger redraw to update reviewed badge
    }

    detailDrawer.classList.add("open");
    detailDrawer.setAttribute("aria-hidden", "false");
    drawerOverlay.classList.add("active");
    if (closeDrawerBtn) {
      closeDrawerBtn.focus();
    } else {
      detailDrawer.focus();
    }
  }

  // 10. Deletion System & Confirmation Modal Helpers
  function openConfirmModal(title, message, callback, triggerEl = null) {
    if (!confirmModal) return;
    lastFocusedModalTrigger = triggerEl || document.activeElement;
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    confirmCallback = callback;
    confirmModal.classList.remove("hidden");
    confirmModal.setAttribute("aria-hidden", "false");
    if (modalCancelBtn) {
      modalCancelBtn.focus();
    }
  }

  function closeConfirmModal() {
    if (!confirmModal) return;
    confirmModal.classList.add("hidden");
    confirmModal.setAttribute("aria-hidden", "true");
    confirmCallback = null;
    if (lastFocusedModalTrigger && typeof lastFocusedModalTrigger.focus === "function") {
      lastFocusedModalTrigger.focus();
      lastFocusedModalTrigger = null;
    }
  }

  function promptDeleteSingle(item, triggerEl = null) {
    const clientName = item.from_name ? `for "${item.from_name}"` : "this record";
    openConfirmModal(
      "Delete Enquiry",
      `Are you sure you want to delete the enquiry ${clientName}? This action cannot be undone.`,
      () => executeDeleteSingle(item),
      triggerEl
    );
  }

  function promptDeleteAll() {
    if (enquiriesData.length === 0) {
      showToast("There are no enquiries to delete.", "error");
      return;
    }

    openConfirmModal(
      "Delete All Enquiries",
      `Are you sure you want to delete ALL ${enquiriesData.length} enquiries? This permanent deletion cannot be undone.`,
      () => executeDeleteAll(),
      deleteAllBtn
    );
  }

  async function executeDeleteSingle(item) {
    try {
      // 1. Remote backend delete dispatch (await confirmation before removing locally)
      await sendDeleteBackend({ action: "delete", timestamp: item.timestamp });

      // 2. Local state & localStorage readLeads cleanup
      enquiriesData = enquiriesData.filter(d => d.timestamp !== item.timestamp);
      filteredData = filteredData.filter(d => d.timestamp !== item.timestamp);
      readLeads = readLeads.filter(ts => ts !== item.timestamp);
      localStorage.setItem("admin_read_leads", JSON.stringify(readLeads));

      // 3. Close drawer if active item is deleted
      if (activeDrawerItem && activeDrawerItem.timestamp === item.timestamp) {
        closeDrawer();
      }

      // 4. Update UI & Metrics
      calculateMetrics();
      renderTable();
      showToast(`Enquiry for ${item.from_name || "client"} deleted.`, "success");
    } catch (err) {
      console.error("Delete record failed:", err);
      showToast("Failed to delete enquiry from database. Please try again.", "error");
    }
  }

  async function executeDeleteAll() {
    try {
      // 1. Remote backend clear dispatch
      await sendDeleteBackend({ action: "deleteAll" });

      // 2. Local state & localStorage cleanup
      enquiriesData = [];
      filteredData = [];
      readLeads = [];
      localStorage.setItem("admin_read_leads", JSON.stringify(readLeads));

      // 3. Close drawer if open
      closeDrawer();

      // 4. Update UI & Metrics
      calculateMetrics();
      renderTable();
      showToast("All enquiries deleted successfully.", "success");
    } catch (err) {
      console.error("Delete all failed:", err);
      showToast("Failed to delete all enquiries from database. Please try again.", "error");
    }
  }

  async function sendDeleteBackend(payload) {
    const sheetUrl = (typeof siteData !== "undefined") ? siteData.googleSheetsUrl : "";
    const password = sessionStorage.getItem("admin_session_token") || "";

    if (!sheetUrl || sheetUrl === "YOUR_GOOGLE_SHEETS_WEB_APP_URL" || sheetUrl === "") {
      throw new Error("Database URL is not configured.");
    }

    const res = await fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        ...payload,
        p: password
      })
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const result = await res.json();
    if (result.status !== "success" && result.result !== "success") {
      throw new Error(result.message || result.result || "Backend rejected deletion.");
    }
    return result;
  }

  function setupClipboardCopy(element, text, successMsg) {
    element.style.cursor = "pointer";
    element.title = "Click to copy";
    element.onclick = (e) => {
      e.preventDefault();
      navigator.clipboard.writeText(text)
        .then(() => {
          showToast(successMsg, "success");
        })
        .catch(err => console.error("Copy failed:", err));
    };
  }

  // Helper: Neutralize CSV spreadsheet formula injection and quote-escape
  function escapeCsvCell(val) {
    const str = (val || "").toString();
    const safeStr = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safeStr.replace(/"/g, '""')}"`;
  }

  // 11. CSV Export System
  function exportToCsv() {
    if (filteredData.length === 0) {
      showToast("No enquiries to export.", "error");
      return;
    }

    let csvContent = "Timestamp,Client Name,Phone,Email,Service Requested,Message\r\n";

    filteredData.forEach(row => {
      const timestamp = escapeCsvCell(row.timestamp);
      const name = escapeCsvCell(row.from_name);
      const phone = escapeCsvCell(row.from_phone);
      const email = escapeCsvCell(row.from_email);
      const service = escapeCsvCell(row.service_required || row.service);
      const message = escapeCsvCell(row.message);

      csvContent += `${timestamp},${name},${phone},${email},${service},${message}\r\n`;
    });

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", objectUrl);
    
    const dateToday = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `negi_tax_enquiries_${dateToday}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
    
    showToast("Enquiries exported successfully!", "success");
  }

  // 12. Toast System (XSS-safe textContent message rendering)
  function showToast(message, type = "success") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    const iconSvg = type === "success" 
      ? `<svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`
      : `<svg class="toast-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;

    toast.innerHTML = iconSvg;
    const msgSpan = document.createElement("span");
    msgSpan.className = "toast-message";
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("show");
    }, 10);

    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => {
        toast.remove();
        if (container.children.length === 0) {
          container.remove();
        }
      }, 400);
    }, 4000);
  }

  function closeDrawer() {
    const wasOpen = detailDrawer.classList.contains("open");
    detailDrawer.classList.remove("open");
    detailDrawer.setAttribute("aria-hidden", "true");
    drawerOverlay.classList.remove("active");
    activeDrawerItem = null;
    if (wasOpen && lastFocusedDrawerTrigger && typeof lastFocusedDrawerTrigger.focus === "function") {
      lastFocusedDrawerTrigger.focus();
      lastFocusedDrawerTrigger = null;
    }
  }

  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener("click", closeDrawer);
  }
  if (drawerOverlay) {
    drawerOverlay.addEventListener("click", closeDrawer);
  }

  // Close active modal or drawer on ESC key
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (confirmModal && !confirmModal.classList.contains("hidden")) {
        closeConfirmModal();
      } else if (detailDrawer && detailDrawer.classList.contains("open")) {
        closeDrawer();
      }
    }
  });
});
