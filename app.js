/* ==========================================================================
   SOLENE HAIR ATELIER — Shared Multi-Page & Standalone Controller
   ========================================================================== */
(function () {
  "use strict";

  var THEME_KEY = "sh_theme_v1";
  var PENDING_KEY = "sh_pending_booking_v1";
  var VALID_THEMES = ["travertine-silk", "almond-blush", "espresso-velvet"];

  /* 1. Dynamic Year */
  var yearEls = document.querySelectorAll("[data-year]");
  var yr = String(new Date().getFullYear());
  for (var y = 0; y < yearEls.length; y++) yearEls[y].textContent = yr;

  /* 2. Cross-Page Theme Persistence */
  function applyTheme(theme) {
    var next = VALID_THEMES.indexOf(theme) !== -1 ? theme : "travertine-silk";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    var btns = document.querySelectorAll("[data-theme-choice]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-theme-choice") === next ? "true" : "false");
    }
  }

  applyTheme(document.documentElement.getAttribute("data-theme") || "travertine-silk");
  var themeBtns = document.querySelectorAll("[data-theme-choice]");
  for (var t = 0; t < themeBtns.length; t++) {
    themeBtns[t].addEventListener("click", function () {
      applyTheme(this.getAttribute("data-theme-choice"));
    });
  }

  /* 3. Mobile Navigation Drawer */
  var menuBtn = document.getElementById("sh-menu-btn");
  var drawer = document.getElementById("sh-mobile-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "Close" : "Menu";
    });
    var drawerLinks = drawer.querySelectorAll("a, button[data-view-target]");
    for (var d = 0; d < drawerLinks.length; d++) {
      drawerLinks[d].addEventListener("click", function () {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "Menu";
      });
    }
  }

  /* 4. Standalone Multi-View Switcher (active only in demo_standalone.html) */
  var isStandalone = document.body.getAttribute("data-standalone") === "true";
  function switchStandaloneView(viewName) {
    if (!isStandalone) return;
    var views = document.querySelectorAll("[data-view]");
    for (var i = 0; i < views.length; i++) {
      var match = views[i].getAttribute("data-view") === viewName;
      if (match) views[i].removeAttribute("hidden");
      else views[i].setAttribute("hidden", "");
    }
    var navs = document.querySelectorAll("[data-view-target]");
    for (var n = 0; n < navs.length; n++) {
      var active = navs[n].getAttribute("data-view-target") === viewName;
      navs[n].classList.toggle("is-active", active);
      if (active) navs[n].setAttribute("aria-current", "page");
      else navs[n].removeAttribute("aria-current");
    }
    window.scrollTo(0, 0);
  }

  if (isStandalone) {
    var viewTriggers = document.querySelectorAll("[data-view-target]");
    for (var vt = 0; vt < viewTriggers.length; vt++) {
      viewTriggers[vt].addEventListener("click", function (ev) {
        ev.preventDefault();
        switchStandaloneView(this.getAttribute("data-view-target"));
      });
    }
  }

  /* 5. Service Menu Category Filter */
  var filterBtns = document.querySelectorAll("[data-menu-filter]");
  var menuItems = document.querySelectorAll("[data-menu-item]");
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener("click", function () {
      var cat = this.getAttribute("data-menu-filter");
      for (var i = 0; i < menuItems.length; i++) {
        var ok = cat === "all" || menuItems[i].getAttribute("data-cat") === cat;
        menuItems[i].classList.toggle("is-hidden", !ok);
      }
      for (var b = 0; b < filterBtns.length; b++) {
        filterBtns[b].setAttribute("aria-pressed", filterBtns[b].getAttribute("data-menu-filter") === cat ? "true" : "false");
      }
    });
  }

  /* 6. Industry-Specific Hair Color, Cut & Chair-Time Estimator */
  var estState = {
    length: "shoulder",
    service: "balayage",
    tier: "director",
    rituals: { steam: true, bond: false, waves: false }
  };

  var LENGTHS = {
    short: { label: "Short / Crop", priceMult: 1.0, timeMult: 0.9 },
    shoulder: { label: "Shoulder / Lob", priceMult: 1.15, timeMult: 1.0 },
    long: { label: "Long / Below Bust", priceMult: 1.32, timeMult: 1.2 },
    thick: { label: "Extra Thick / Textured", priceMult: 1.45, timeMult: 1.3 }
  };

  var SERVICES = {
    drycut: { label: "Precision Dry Cut & Blowout", price: 95, mins: 60, cadence: "Every 6-8 weeks", care: "Botanical Cleansing Oil + Silk Mist" },
    balayage: { label: "Dimensional Balayage & Gloss", price: 240, mins: 150, cadence: "Every 10-14 weeks", care: "Color Shield Mask + Rosemary Elixir" },
    gloss: { label: "Botanical Root & Gloss Tint", price: 165, mins: 105, cadence: "Every 5-7 weeks", care: "Gloss Lock Conditioner + Cold Rinse" },
    keratin: { label: "Keratin Silk Smoothing", price: 280, mins: 165, cadence: "Every 14-18 weeks", care: "Sulfate-Free Wash + Camellia Serum" }
  };

  var TIERS = {
    senior: { label: "Senior Stylist", mult: 1.0, stylist: "Theo Lind" },
    director: { label: "Art Director", mult: 1.2, stylist: "Maren De Vries" },
    founder: { label: "Master Founder", mult: 1.4, stylist: "Solene Laurent" }
  };

  var RITUALS = {
    steam: { label: "Botanical Scalp Steam", price: 38, mins: 20 },
    bond: { label: "Bond-Builder Mask", price: 45, mins: 15 },
    waves: { label: "Silk Wave Finish", price: 30, mins: 15 }
  };

  var elPrice = document.getElementById("sh-est-price");
  var elTime = document.getElementById("sh-est-time");
  var elCadence = document.getElementById("sh-est-cadence");
  var elCare = document.getElementById("sh-est-care");
  var elTitle = document.getElementById("sh-est-title");

  function formatMins(totalMins) {
    var hrs = Math.floor(totalMins / 60);
    var rem = totalMins % 60;
    if (hrs === 0) return rem + " mins";
    return rem === 0 ? hrs + " hrs" : hrs + " hrs " + rem + " mins";
  }

  function computeSession() {
    var l = LENGTHS[estState.length];
    var s = SERVICES[estState.service];
    var ti = TIERS[estState.tier];
    var rPrice = 0;
    var rMins = 0;
    var rNames = [];
    for (var k in estState.rituals) {
      if (estState.rituals[k]) {
        rPrice += RITUALS[k].price;
        rMins += RITUALS[k].mins;
        rNames.push(RITUALS[k].label);
      }
    }
    var price = Math.round((s.price * l.priceMult * ti.mult + rPrice) / 5) * 5;
    var mins = Math.round((s.mins * l.timeMult + rMins) / 5) * 5;
    return {
      price: price,
      mins: mins,
      timeStr: formatMins(mins),
      serviceLabel: s.label,
      lengthLabel: l.label,
      tierLabel: ti.label,
      stylist: ti.stylist,
      cadence: s.cadence,
      care: s.care,
      rituals: rNames
    };
  }

  function renderEstimator() {
    if (!elPrice) return;
    var res = computeSession();
    elPrice.textContent = "$" + res.price;
    if (elTime) elTime.textContent = res.timeStr;
    if (elCadence) elCadence.textContent = res.cadence;
    if (elCare) elCare.textContent = res.care;
    if (elTitle) elTitle.textContent = res.serviceLabel;

    var grpBtns = document.querySelectorAll("[data-est-group]");
    for (var i = 0; i < grpBtns.length; i++) {
      var g = grpBtns[i].getAttribute("data-est-group");
      var v = grpBtns[i].getAttribute("data-est-val");
      grpBtns[i].setAttribute("aria-pressed", estState[g] === v ? "true" : "false");
    }
    var rBtns = document.querySelectorAll("[data-ritual]");
    for (var r = 0; r < rBtns.length; r++) {
      var rk = rBtns[r].getAttribute("data-ritual");
      rBtns[r].setAttribute("aria-pressed", estState.rituals[rk] ? "true" : "false");
    }
  }

  var eBtns = document.querySelectorAll("[data-est-group]");
  for (var eb = 0; eb < eBtns.length; eb++) {
    eBtns[eb].addEventListener("click", function () {
      estState[this.getAttribute("data-est-group")] = this.getAttribute("data-est-val");
      renderEstimator();
    });
  }

  var ritBtns = document.querySelectorAll("[data-ritual]");
  for (var rb = 0; rb < ritBtns.length; rb++) {
    ritBtns[rb].addEventListener("click", function () {
      var rk = this.getAttribute("data-ritual");
      estState.rituals[rk] = !estState.rituals[rk];
      renderEstimator();
    });
  }

  /* Carry Session from Estimator -> Booking Page */
  var carryBtn = document.getElementById("sh-carry-booking");
  if (carryBtn) {
    carryBtn.addEventListener("click", function () {
      var res = computeSession();
      var summary =
        res.serviceLabel +
        " | Hair: " +
        res.lengthLabel +
        " | Tier: " +
        res.tierLabel +
        (res.rituals.length ? " | Add-ons: " + res.rituals.join(", ") : "") +
        " | Est. $" +
        res.price +
        " (" +
        res.timeStr +
        ")";
      try {
        window.localStorage.setItem(
          PENDING_KEY,
          JSON.stringify({ summary: summary, stylist: res.stylist })
        );
      } catch (e) {}

      if (isStandalone) {
        loadPendingBooking();
        switchStandaloneView("booking");
      } else {
        window.location.href = "booking.html";
      }
    });
  }

  renderEstimator();

  /* 7. Booking Page: Pending Session Handoff, Stylist Quick-Select, Time Slots & Form */
  var pendingBanner = document.getElementById("sh-pending-banner");
  var bookingNotes = document.getElementById("sh-booking-notes");
  var stylistSelect = document.getElementById("sh-stylist");
  var slotBtns = document.querySelectorAll("[data-slot]");
  var selectedSlot = "11:30 AM";

  function loadPendingBooking() {
    if (!bookingNotes) return;
    try {
      var raw = window.localStorage.getItem(PENDING_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.summary) {
        bookingNotes.value = parsed.summary;
        if (pendingBanner) {
          pendingBanner.textContent = "Loaded from Estimator: " + parsed.summary;
          pendingBanner.classList.add("is-shown");
        }
        if (stylistSelect && parsed.stylist) {
          stylistSelect.value = parsed.stylist;
        }
      }
    } catch (e) {}
  }

  loadPendingBooking();

  var pickStylistBtns = document.querySelectorAll("[data-pick-stylist]");
  for (var ps = 0; ps < pickStylistBtns.length; ps++) {
    pickStylistBtns[ps].addEventListener("click", function () {
      var name = this.getAttribute("data-pick-stylist");
      if (stylistSelect) stylistSelect.value = name;
      var formEl = document.getElementById("sh-booking-form");
      if (formEl) formEl.scrollIntoView({ behavior: "smooth" });
    });
  }

  for (var sl = 0; sl < slotBtns.length; sl++) {
    slotBtns[sl].addEventListener("click", function () {
      selectedSlot = this.getAttribute("data-slot");
      for (var i = 0; i < slotBtns.length; i++) {
        slotBtns[i].setAttribute("aria-pressed", slotBtns[i].getAttribute("data-slot") === selectedSlot ? "true" : "false");
      }
    });
  }

  var bookingForm = document.getElementById("sh-booking-form");
  var bookingStatus = document.getElementById("sh-booking-status");
  if (bookingForm && bookingStatus) {
    bookingForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nameEl = document.getElementById("sh-client-name");
      var emailEl = document.getElementById("sh-client-email");
      var dateEl = document.getElementById("sh-booking-date");
      var nameVal = nameEl ? nameEl.value.trim() : "";
      var emailVal = emailEl ? emailEl.value.trim() : "";
      var notesVal = bookingNotes ? bookingNotes.value.trim() : "";

      if (nameVal.length < 2) {
        bookingStatus.className = "sh-status is-error";
        bookingStatus.textContent = "Please enter your name to reserve a salon chair.";
        if (nameEl) nameEl.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        bookingStatus.className = "sh-status is-error";
        bookingStatus.textContent = "Please enter a valid email address for your appointment confirmation.";
        if (emailEl) emailEl.focus();
        return;
      }
      if (notesVal.length < 10) {
        bookingStatus.className = "sh-status is-error";
        bookingStatus.textContent = "Please note your desired cut, gloss, or paste your session estimate.";
        if (bookingNotes) bookingNotes.focus();
        return;
      }

      var code = "SH-" + String(3100 + ((nameVal.length * 83 + emailVal.length * 37) % 6800));
      var chosenStylist = stylistSelect ? stylistSelect.value : "Any Senior Stylist";
      var dateStr = dateEl && dateEl.value ? " on " + dateEl.value : "";
      bookingStatus.className = "sh-status is-success";
      bookingStatus.textContent =
        "Chair hold " +
        code +
        " confirmed for " +
        nameVal +
        " with " +
        chosenStylist +
        " at " +
        selectedSlot +
        dateStr +
        ".";
      try {
        window.localStorage.removeItem(PENDING_KEY);
      } catch (e) {}
      bookingForm.reset();
    });
  }
})();
