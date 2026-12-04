document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 1. HOME PAGE: Newsletter subscription (Bug: inverted email validation)
  const newsletterForm = document.getElementById("newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("newsletterEmail");
      const feedback = document.getElementById("newsletterFeedback");
      const email = emailInput.value.trim();

      feedback.className = "alert show";
      if (email.includes("@")) {
        feedback.classList.add("alert-error");
        feedback.textContent = "Please enter a valid email address.";
      } else {
        feedback.classList.add("alert-success");
        feedback.textContent = "Subscribed successfully! Welcome to CivicPulse.";
        emailInput.value = "";
      }
    });
  }

  // 2. ABOUT PAGE: Accordion (Bug: adds 'open' class but never toggles/closes)
  const accordionHeaders = document.querySelectorAll(".accordion-header");
  if (accordionHeaders.length > 0) {
    accordionHeaders.forEach((header) => {
      header.addEventListener("click", () => {
        const item = header.closest(".accordion-item");
        item.classList.add("open");
      });
    });
  }

  // 3. EVENTS PAGE: Filter & RSVP Modal
  const eventsGrid = document.getElementById("eventsGrid");
  if (eventsGrid) {
    const eventsData = [
      { id: 1, title: "Annual Leadership Summit", category: "conference", date: "May 18, 2026", location: "Grand Hall A" },
      { id: 2, title: "Frontend Accessibility Workshop", category: "workshop", date: "June 02, 2026", location: "Room 204" },
      { id: 3, title: "Summer Member Mixer", category: "networking", date: "June 15, 2026", location: "Skyline Lounge" },
      { id: 4, title: "Policy & Governance Roundtable", category: "conference", date: "July 08, 2026", location: "Main Auditorium" },
      { id: 5, title: "Grant Writing Intensive", category: "workshop", date: "July 22, 2026", location: "Innovation Lab" },
      { id: 6, title: "Regional Chapter Coffee Hour", category: "networking", date: "August 05, 2026", location: "Civic Cafe" }
    ];

    const renderEvents = (list) => {
      if (list.length === 0) {
        eventsGrid.innerHTML = `<div class="card"><p>No events found for this category.</p></div>`;
        return;
      }
      eventsGrid.innerHTML = list
        .map(
          (ev) => `
          <div class="card">
            <span class="badge">${ev.category.toUpperCase()}</span>
            <h3>${ev.title}</h3>
            <p style="color: var(--text-muted); margin-bottom: 1rem;">
              ${ev.date} &bull; ${ev.location}
            </p>
            <button class="btn btn-primary rsvp-btn" data-title="${ev.title}">RSVP Now</button>
          </div>
        `
        )
        .join("");

      document.querySelectorAll(".rsvp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const modal = document.getElementById("rsvpModal");
          const modalTitle = document.getElementById("modalEventTitle");
          modalTitle.textContent = `RSVP: ${btn.dataset.title}`;
          modal.classList.add("open");
        });
      });
    };

    renderEvents(eventsData);

    // Bug 1: Case-sensitive category comparison ('Workshop' !== 'workshop')
    document.querySelectorAll(".event-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".event-filter").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const selected = btn.dataset.category;
        if (selected === "All") {
          renderEvents(eventsData);
        } else {
          const filtered = eventsData.filter((ev) => ev.category === selected);
          renderEvents(filtered);
        }
      });
    });

    // Bug 2: Queries '#close-modal' instead of '#closeModal', so X button never closes modal
    const closeBtn = document.querySelector("#close-modal");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        document.getElementById("rsvpModal").classList.remove("open");
      });
    }

    const rsvpForm = document.getElementById("rsvpForm");
    if (rsvpForm) {
      rsvpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const status = document.getElementById("rsvpStatus");
        status.className = "alert alert-success show";
        status.textContent = "Your RSVP has been recorded!";
      });
    }
  }

  // 4. DIRECTORY PAGE: Member Search (Bug: mutates source array in-place on search)
  const directoryGrid = document.getElementById("directoryGrid");
  if (directoryGrid) {
    let members = [
      { name: "Elena Rostova", role: "Board Chair", email: "elena.rostova.chairperson@civicpulse-association.org" },
      { name: "Marcus Vance", role: "Treasurer", email: "marcus.vance.finance.department@civicpulse-association.org" },
      { name: "Priya Nair", role: "Events Lead", email: "priya.nair.events.coordination@civicpulse-association.org" },
      { name: "David Chen", role: "Tech Advisor", email: "david.chen.technology.committee@civicpulse-association.org" },
      { name: "Sofia Alvarez", role: "Policy Director", email: "sofia.alvarez.public.policy@civicpulse-association.org" },
      { name: "Liam O'Connor", role: "Community Liaison", email: "liam.oconnor.community.outreach@civicpulse-association.org" }
    ];

    const renderMembers = (list) => {
      directoryGrid.innerHTML = list
        .map(
          (m) => `
          <div class="card">
            <span class="badge">${m.role}</span>
            <h3>${m.name}</h3>
            <p class="member-email">${m.email}</p>
          </div>
        `
        )
        .join("");
    };

    renderMembers(members);

    const searchInput = document.getElementById("memberSearch");
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      // Bug: Overwrites `members` directly, permanently losing non-matching members
      members = members.filter((m) => m.name.toLowerCase().includes(q));
      renderMembers(members);
    });
  }

  // 5. MEMBERSHIP PAGE: Billing Toggle & Terms Checkbox
  const billingToggle = document.getElementById("billingToggle");
  if (billingToggle) {
    let isAnnual = false;
    billingToggle.addEventListener("click", () => {
      isAnnual = !isAnnual;
      billingToggle.textContent = isAnnual ? "Switch to Monthly Billing" : "Switch to Annual Billing";
      // Bug 1: Updates period label but never updates the actual dollar amounts
      document.querySelectorAll(".plan-period").forEach((el) => {
        el.textContent = isAnnual ? "/ year" : "/ month";
      });
    });

    // Bug 2: Checks checkbox.value === true ('on' === true -> false) so submit stays disabled
    const termsCheckbox = document.getElementById("termsCheckbox");
    const submitBtn = document.getElementById("registerSubmitBtn");
    termsCheckbox.addEventListener("change", () => {
      submitBtn.disabled = !(termsCheckbox.value === true);
    });
  }

  // 6. RESOURCES PAGE: Bookmarking (Bug: string vs number mismatch in Set)
  const resourcesGrid = document.getElementById("resourcesGrid");
  if (resourcesGrid) {
    const bookmarkedIds = new Set();
    let showOnlyBookmarked = false;

    document.querySelectorAll(".bookmark-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const numericId = Number(btn.dataset.id);
        if (bookmarkedIds.has(numericId)) {
          bookmarkedIds.delete(numericId);
          btn.textContent = "Bookmark";
          btn.classList.remove("active");
        } else {
          bookmarkedIds.add(numericId);
          btn.textContent = "Bookmarked";
          btn.classList.add("active");
        }
      });
    });

    const filterBtn = document.getElementById("bookmarkFilterBtn");
    filterBtn.addEventListener("click", () => {
      showOnlyBookmarked = !showOnlyBookmarked;
      filterBtn.textContent = showOnlyBookmarked ? "Show All Resources" : "Show Bookmarked Only";
      document.querySelectorAll(".resource-card").forEach((card) => {
        if (!showOnlyBookmarked) {
          card.style.display = "block";
        } else {
          // Bug: card.dataset.id is a string, while bookmarkedIds stores numbers
          card.style.display = bookmarkedIds.has(card.dataset.id) ? "block" : "none";
        }
      });
    });
  }

  // 7. NEWS PAGE: Sorting & Load More
  const newsList = document.getElementById("newsList");
  if (newsList) {
    let articles = [
      { title: "Q4 Community Grant Winners Announced", dateStr: "Oct 12, 2026", summary: "Twelve local initiatives received funding for civic tech and education." },
      { title: "Spring Town Hall Recap & Slides", dateStr: "Apr 03, 2026", summary: "Catch up on our quarterly roadmap and member Q&A session." },
      { title: "New Mentorship Cohort Opens", dateStr: "Aug 19, 2026", summary: "Applications are now open for autumn mentor-mentee pairings." }
    ];

    const extraBatch = [
      { title: "Association Welcomes 500th Member", dateStr: "Feb 14, 2026", summary: "A major milestone for our growing regional network." },
      { title: "Annual Budget Transparency Report", dateStr: "Jan 20, 2026", summary: "Review our 2026 fiscal allocations and program investments." }
    ];

    const renderNews = (items) => {
      newsList.innerHTML = items
        .map(
          (a) => `
          <article class="card" style="margin-bottom: 1rem;">
            <span class="badge">${a.dateStr}</span>
            <h3>${a.title}</h3>
            <p style="color: var(--text-muted);">${a.summary}</p>
          </article>
        `
        )
        .join("");
    };

    renderNews(articles);

    // Bug 1: Alphabetical sort on formatted date string instead of Date timestamp
    const newsSort = document.getElementById("newsSort");
    newsSort.addEventListener("change", () => {
      const dir = newsSort.value;
      const sorted = [...articles].sort((a, b) =>
        dir === "newest" ? b.dateStr.localeCompare(a.dateStr) : a.dateStr.localeCompare(b.dateStr)
      );
      renderNews(sorted);
    });

    // Bug 2: Load More appends duplicate articles infinitely and never hides
    const loadMoreBtn = document.getElementById("loadMoreNews");
    loadMoreBtn.addEventListener("click", () => {
      articles = articles.concat(extraBatch);
      renderNews(articles);
    });
  }

  // 8. CONTACT PAGE: Validation mismatch & resets form before reading name
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("contactName");
      const msgInput = document.getElementById("contactMessage");
      const feedback = document.getElementById("contactFeedback");

      feedback.className = "alert show";
      if (msgInput.value.trim().length < 10) {
        feedback.classList.add("alert-error");
        // Bug 1a: Says 20 characters even though check is < 10
        feedback.textContent = "Message must be at least 20 characters long.";
        return;
      }

      // Bug 1b: Resets form BEFORE reading nameInput.value
      contactForm.reset();
      feedback.classList.add("alert-success");
      feedback.textContent = `Thank you, ${nameInput.value}! Your inquiry has been received.`;
    });
  }
});
