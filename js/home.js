document.addEventListener("DOMContentLoaded", () => {
  if (typeof siteData === "undefined") {
    console.error("siteData is not defined. Skipping dynamic population.");
    return;
  }

  // ─── Animated Counter Helper ──────────────────────────────────────────────
  /**
   * Animates a numeric counter from 0 up to `target`.
   * @param {HTMLElement} el      - The element to update
   * @param {number}      target  - Final numeric value
   * @param {string}      suffix  - Text suffix appended after the number (e.g. "+")
   * @param {number}      duration - Animation duration in ms
   */
  function animateCounter(el, target, suffix = "", duration = 1600) {
    // Respect reduced-motion preference — skip animation
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = target + suffix;
      return;
    }
    const start = performance.now();
    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic: starts fast, slows down at end for natural feel
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 1. Populate Trust Strip (grounded local facts; animate numeric years only)
  const trustYearsVal = document.querySelector("#trust-years-val");
  const yearsTarget = parseInt(siteData.principal.experience, 10) || 20;
  const trustSection = document.querySelector(".trust-strip");
  let countersStarted = false;

  if (trustSection && trustYearsVal) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !countersStarted) {
            countersStarted = true;
            animateCounter(trustYearsVal, yearsTarget, "+", 1600);
            observer.disconnect(); // fire once only
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(trustSection);
  } else if (trustYearsVal) {
    trustYearsVal.textContent = yearsTarget + "+";
  }

  // 1b. Situation-Based Client Triage Controller
  const triageButtons = document.querySelectorAll(".triage-tab-btn");
  const triageServiceName = document.querySelector("#triage-service-name");
  const triageServiceDesc = document.querySelector("#triage-service-desc");
  const triageDeliverablesList = document.querySelector("#triage-deliverables-list");
  const triageTurnaround = document.querySelector("#triage-turnaround");
  const triageBookLink = document.querySelector("#triage-book-link");
  const triageWaLink = document.querySelector("#triage-wa-link");

  function renderSituation(key) {
    if (!siteData.situations || !siteData.situations[key]) return;
    const item = siteData.situations[key];
    if (triageServiceName) triageServiceName.textContent = item.recommendedService;
    if (triageServiceDesc) triageServiceDesc.textContent = item.summary;

    if (triageDeliverablesList && Array.isArray(item.deliverables)) {
      triageDeliverablesList.innerHTML = "";
      item.deliverables.forEach(entry => {
        const li = document.createElement("li");
        li.textContent = entry;
        triageDeliverablesList.appendChild(li);
      });
    }

    if (triageTurnaround && item.turnaround) {
      triageTurnaround.innerHTML = "";
      const strong = document.createElement("strong");
      strong.textContent = "Typical Turnaround: ";
      triageTurnaround.appendChild(strong);
      triageTurnaround.appendChild(document.createTextNode(item.turnaround));
    }

    if (triageBookLink) {
      triageBookLink.href = `contact.html?service=${encodeURIComponent(item.recommendedService)}`;
    }
    if (triageWaLink) {
      const waMsg = encodeURIComponent(`Hello, I'd like help with ${item.recommendedService}.`);
      triageWaLink.href = `${siteData.contact.whatsappLink}?text=${waMsg}`;
    }
  }

  if (triageButtons.length > 0) {
    renderSituation("salaried");
    triageButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        triageButtons.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");
        renderSituation(btn.getAttribute("data-situation"));
      });
    });
  }

  // 2. Populate Services Preview
  const servicesGrid = document.querySelector("#services-preview-grid");
  if (servicesGrid) {
    servicesGrid.innerHTML = "";
    // Show up to 6 services in preview as a numbered ledger index
    const previewServices = siteData.services.slice(0, 6);
    previewServices.forEach(service => {
      const card = document.createElement("div");
      card.className = "service-card reveal-item";
      card.innerHTML = `
        <span class="service-num">${service.number}</span>
        <span class="service-tag">${service.tag}</span>
        <h3 class="service-name">${service.title}</h3>
        <p class="service-desc">${service.desc}</p>
      `;
      servicesGrid.appendChild(card);
    });
  }

  // 3. Populate About Preview
  const aboutName = document.querySelector("#about-preview-name");
  const aboutBio  = document.querySelector("#about-preview-bio");
  if (aboutName) {
    aboutName.textContent = siteData.principal.name;
  }
  if (aboutBio) {
    aboutBio.textContent = siteData.principal.bio[0];
  }

  // 4. Interactive Document Checklist Helper
  const tabButtons = document.querySelectorAll(".checklist-tab-btn");
  const panelContainer = document.querySelector("#checklist-panel");

  function renderChecklist(tabId) {
    if (!panelContainer || !siteData.checklists || !siteData.checklists[tabId]) return;
    const checklistData = siteData.checklists[tabId];
    
    // Build checkmark icons and list items with index for staggered animation
    const listHtml = `
      <ul class="checklist-list">
        ${checklistData.docs.map((doc, idx) => `
          <li class="checklist-item" style="--item-index: ${idx};">
            <svg class="checklist-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>${doc}</span>
          </li>
        `).join('')}
      </ul>
    `;
    
    panelContainer.innerHTML = listHtml;
    
    // Trigger CSS fade-in animation
    panelContainer.classList.remove("animating");
    void panelContainer.offsetWidth; // force layout reflow
    panelContainer.classList.add("animating");
  }

  if (tabButtons.length > 0 && panelContainer) {
    // Initial Render (default active tab is ITR) with a slight delay so visual loading is visible
    setTimeout(() => {
      renderChecklist("itr");
    }, 200);

    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        // Remove active state from current tabs
        tabButtons.forEach(b => {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        
        // Add active state to clicked tab
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        
        // Update panel ARIA label
        panelContainer.setAttribute("aria-labelledby", btn.id);
        
        // Render document checklist
        const tabId = btn.getAttribute("data-tab");
        renderChecklist(tabId);
      });
      
      // WAI-ARIA tab navigation
      btn.addEventListener("keydown", (e) => {
        const tabList = Array.from(tabButtons);
        const index = tabList.indexOf(btn);
        let nextBtn;
        
        if (e.key === "ArrowRight") {
          nextBtn = tabList[(index + 1) % tabList.length];
        } else if (e.key === "ArrowLeft") {
          nextBtn = tabList[(index - 1 + tabList.length) % tabList.length];
        }
        
        if (nextBtn) {
          nextBtn.focus();
          nextBtn.click();
        }
      });
    });
  }

  // 5. Re-scan dynamic elements for scroll reveals
  if (typeof window.observeElements === "function") {
    window.observeElements(document.body);
  }
});

