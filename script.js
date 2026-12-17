/* Merry Market landing page: small helper script.
   EDIT HERE: set the real WhatsApp number (digits only, with country code, for example 923001234567). */
const WHATSAPP_NUMBER = "923000000000";       // DEMO number for testing: replace with the real one (digits only, country code first)
const NUMBER_IS_DEMO  = false;                 // shows an on-page warning when true
const PHONE_DISPLAY   = "+92 300 0000000";     // how the number is shown on the page
const GREETING        = "Hello Merry Market! I would like to order from the Christmas Collection:";

(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var toggle = $(".nav-toggle"), nav = $("#site-nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#site-nav a").forEach(function (a) {
    a.addEventListener("click", function () { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); });
  });

  /* order message builder (no checkout: it only prepares a WhatsApp message) */
  var rows = $$(".item-row").map(function (row) {
    var cb = $("input[type=checkbox]", row), qty = $("input[type=number]", row);
    return { cb: cb, qty: qty, name: cb.value };
  });
  var fName = $("#f-name"), fCity = $("#f-city"), fNotes = $("#f-notes");
  var preview = $("#f-preview"), wa = $("#wa-link"), status = $("#copy-status");
  var isPlaceholder = false;
  $("#phone-text").textContent = PHONE_DISPLAY;
  if (NUMBER_IS_DEMO) { $("#phone-warning").hidden = false; }

  function buildMessage() {
    var lines = [GREETING];
    var chosen = rows.filter(function (r) { return r.cb.checked; });
    var total = 0;
    if (chosen.length) {
      chosen.forEach(function (r) {
        var q = Math.max(1, Math.min(20, parseInt(r.qty.value, 10) || 1));
        total += q * (parseInt(r.cb.getAttribute("data-price"), 10) || 0);
        lines.push("- " + r.name + " x " + q);
      });
      lines.push("Items total (before delivery): PKR " + total.toLocaleString("en-US"));
    } else {
      lines.push("(I have not chosen items yet. Please tell me about the collection.)");
    }
    if (fName.value.trim()) lines.push("Name: " + fName.value.trim());
    if (fCity.value.trim()) lines.push("City: " + fCity.value.trim());
    if (fNotes.value.trim()) lines.push("Notes: " + fNotes.value.trim());
    return lines.join("\n");
  }
  function refresh() {
    var tl = $("#total-line");
    rows.forEach(function (r) { r.qty.disabled = !r.cb.checked; });
    var msg = buildMessage();
    var m = msg.match(/Items total \(before delivery\): (PKR [\d,]+)/);
    tl.textContent = m ? "Items total: " + m[1] + " (before delivery)" : "";
    preview.value = msg;
    wa.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
    status.textContent = "";
  }
  $("#order-form").addEventListener("input", refresh);
  $("#order-form").addEventListener("change", refresh);
  $("#order-form").addEventListener("submit", function (e) { e.preventDefault(); });

  function go(names) {
    rows.forEach(function (r) { r.cb.checked = names.indexOf(r.name) !== -1; if (r.cb.checked) r.qty.value = 1; });
    refresh();
    var target = $("#order");
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    status.textContent = "Added to your message. Add your name and city, then send it on WhatsApp.";
  }
  $$("[data-order]").forEach(function (b) {
    b.addEventListener("click", function () { go([b.getAttribute("data-order")]); });
  });
  $$("[data-set]").forEach(function (b) {
    b.addEventListener("click", function () { go(b.getAttribute("data-set").split("|")); });
  });

  wa.addEventListener("click", function (e) {
    if (isPlaceholder) {
      e.preventDefault();
      status.textContent = "WhatsApp number is still a placeholder. Set WHATSAPP_NUMBER in script.js, or use Copy message.";
    }
  });
  $("#copy-btn").addEventListener("click", function () {
    var done = function () { status.textContent = "Message copied. Paste it into WhatsApp."; };
    var fail = function () { preview.focus(); preview.select(); status.textContent = "Select the message above and copy it."; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(preview.value).then(done, fail); }
      else { fail(); }
    } catch (err) { fail(); }
  });

  /* footer social placeholders do nothing until you add real links */
  $$("a[data-placeholder]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); }); });

  refresh();
})();
