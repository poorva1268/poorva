/* ============================================================
   PORTFOLIO SCRIPT — Boyidapu Poorvankar
   Handles: mobile menu, navbar effects, scroll-reveal,
   active nav highlighting, back-to-top, and the contact form.
   ============================================================ */

"use strict";

/* ---------- 1. MOBILE NAVIGATION (hamburger menu) ---------- */
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");

navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.classList.toggle("open", isOpen);
  // Keep the button state accessible to screen readers
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the mobile menu after clicking any navigation link
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* ---------- 2. NAVBAR SHADOW ON SCROLL ---------- */
const navbar = document.getElementById("navbar");

function updateNavbar() {
  // Add a border/shadow once the user scrolls down a bit
  navbar.classList.toggle("scrolled", window.scrollY > 20);
}

window.addEventListener("scroll", updateNavbar);
updateNavbar(); // run once on page load

/* ---------- 3. SCROLL-REVEAL ANIMATIONS ----------
   Uses IntersectionObserver: elements with the .reveal class
   fade in the first time they enter the viewport. */
const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target); // animate only once
      }
    });
  },
  { threshold: 0.15 }
);

revealElements.forEach((el) => revealObserver.observe(el));

/* ---------- 4. ACTIVE NAV LINK HIGHLIGHTING ----------
   Highlights the menu item for the section currently on screen. */
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

function highlightNav() {
  let currentId = "home";

  sections.forEach((section) => {
    // 120px offset accounts for the fixed navbar height
    if (window.scrollY >= section.offsetTop - 120) {
      currentId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
  });
}

window.addEventListener("scroll", highlightNav);
highlightNav(); // run once on page load

/* ---------- 5. BACK-TO-TOP BUTTON ---------- */
const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  // Show the button after scrolling down 400px
  backToTop.classList.toggle("show", window.scrollY > 400);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- 6. CONTACT FORM (Web3Forms — sends real emails) ----------
   The form sends messages DIRECTLY to boyidapu06@gmail.com using
   Web3Forms (https://web3forms.com) — a free service for static
   sites (250 messages/month). The visitor does NOT need to open
   any email application.

   The form's public access key is set as a hidden "access_key"
   input inside the form in index.html. Manage the form at
   https://app.web3forms.com (login with boyidapu06@gmail.com). */
const FORM_ENDPOINT = "https://api.web3forms.com/submit";

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitButton = contactForm.querySelector('button[type="submit"]');

// Helper to show a status message under the button
function showStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "form-status " + type; // "success" or "error"
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the default page reload

  // Read and trim all field values
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  // --- Validation: name, email, and message are required ---
  if (!name || !email || !message) {
    showStatus("Please fill in your name, email, and message.", "error");
    return;
  }

  // Basic email format check
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showStatus("Please enter a valid email address.", "error");
    return;
  }

  // Guard against double-clicks while a submission is in progress
  if (submitButton.disabled) {
    return;
  }

  // --- Send the message to Web3Forms ---
  // Disable the button while sending so it can't be clicked twice
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  showStatus("", "");

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Accept": "application/json" }, // ask Web3Forms for a JSON reply
      body: new FormData(contactForm),
    });

    const data = await response.json().catch(() => null);

    // Web3Forms replies with { success: true, message: "..." } on success
    if (response.ok && data && String(data.success) === "true") {
      showStatus(
        "✅ Thank you, " + name + "! Your message has been sent successfully.",
        "success"
      );
      contactForm.reset();
    } else {
      // The service rejected the submission — show its reason if available
      const reason =
        data && data.message
          ? data.message
          : "the form service is temporarily unavailable — error " + response.status;
      showStatus(
        "❌ Could not send your message (" + reason + "). " +
        "Please email boyidapu06@gmail.com directly.",
        "error"
      );
    }
  } catch (networkError) {
    // No internet connection or the request was blocked
    showStatus(
      "❌ Network error — please check your connection and try again, " +
      "or email boyidapu06@gmail.com directly.",
      "error"
    );
  } finally {
    // Re-enable the button in all cases
    submitButton.disabled = false;
    submitButton.textContent = "Send Message";
  }
});

/* ---------- 7. FOOTER YEAR ----------
   Automatically shows the current year in the footer. */
document.getElementById("year").textContent = new Date().getFullYear();
