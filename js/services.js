document.addEventListener("DOMContentLoaded", () => {
  if (typeof siteData === "undefined") {
    console.error("siteData is not defined. Skipping dynamic population.");
    return;
  }

  const servicesStackedList = document.querySelector("#services-stacked-list");
  const servicesJumpList = document.querySelector("#services-jump-list");
  const tabs = document.querySelectorAll(".filter-tab");

  function renderServices(filter = "all") {
    if (!servicesStackedList || !siteData.services) return;

    // Clear list & index rail
    servicesStackedList.innerHTML = "";
    if (servicesJumpList) {
      servicesJumpList.innerHTML = "";
    }

    // Filter services based on category matching
    const filteredServices = filter === "all"
      ? siteData.services
      : siteData.services.filter(s => s.category === filter);

    if (filteredServices.length === 0) {
      servicesStackedList.innerHTML = `<p class="no-services-message">No services found in this category.</p>`;
      return;
    }

    // Populate dossier and sticky rail jump index
    filteredServices.forEach((service) => {
      const block = document.createElement("div");
      
      block.id = `service-${service.id}`;
      block.className = "service-block service-block-animate";
      
      const waText = encodeURIComponent(`I'd like to enquire about ${service.title}.`);
      const waLink = `${siteData.contact.whatsappLink}?text=${waText}`;
      const formLink = `contact.html?service=${encodeURIComponent(service.title)}`;

      block.innerHTML = `
        <div class="service-block-header">
          <span class="service-block-number">${service.number}</span>
          <h3 class="service-block-title">${service.title}</h3>
        </div>
        <p class="service-block-desc">${service.desc}</p>
        <p class="service-block-audience"><strong>Best suited for:</strong> ${service.audience}</p>
        <div class="service-block-actions">
          <a href="${waLink}" class="service-block-link" target="_blank" rel="noopener">Enquire on WhatsApp</a>
          <a href="${formLink}" class="service-block-form-link">Book via Form</a>
        </div>
      `;
      servicesStackedList.appendChild(block);

      if (servicesJumpList) {
        const li = document.createElement("li");
        const anchor = document.createElement("a");
        anchor.href = `#service-${service.id}`;
        anchor.innerHTML = `<span class="jump-num">${service.number}</span><span>${service.title}</span>`;
        li.appendChild(anchor);
        servicesJumpList.appendChild(li);
      }
    });

    // Re-scan dynamic elements for scroll reveals
    if (typeof window.observeElements === "function") {
      window.observeElements(document.body);
    }
  }

  // Bind tab click events
  if (tabs.length > 0) {
    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        // Toggle active states
        tabs.forEach(t => {
          t.classList.remove("active");
          t.setAttribute("aria-pressed", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-pressed", "true");

        // Filter list
        const filterVal = tab.getAttribute("data-filter");
        renderServices(filterVal);
      });
    });
  }

  // Initial full render
  renderServices("all");
});
