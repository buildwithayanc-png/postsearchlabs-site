/*
  AUDIT START (home page)
  The website boxes on the home page (in the hero and in the "AI visibility audit" section)
  send the visitor to the audit page with their website already filled in.
  Which audit page, and which price, comes from geo.js: ₹99 in India, $99 elsewhere.

  Orders and payments happen on the audit pages, not here:
    India          https://audit.postsearchlabs.com            → Supabase table audit_orders
    International  the postsearchlabs-audit-global page        → Supabase table audit_orders_intl
  The old free-check form saved to the table website_leads. That table still holds the old leads.
*/
(function () {
  var FALLBACK = "https://buildwithayanc-png.github.io/postsearchlabs-audit-global/";

  function clean(v, max) { return String(v || "").trim().replace(/\s+/g, " ").slice(0, max); }
  function normSite(v) {
    v = clean(v, 300);
    if (v && !/^https?:\/\//i.test(v)) v = "https://" + v;
    return v;
  }
  function looksLikeSite(v) { return /^https?:\/\/[^\s\/.]+(\.[^\s\/.]+)*\.[a-z]{2,}([\/?#]\S*)?$/i.test(v); }

  Array.prototype.forEach.call(document.querySelectorAll("[data-site-form]"), function (siteForm) {
    var siteInput = siteForm.elements.namedItem("website");
    var hint = siteForm.parentElement.querySelector("[data-site-hint]");
    var place = siteForm.getAttribute("data-site-form") || "home";

    siteForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var site = normSite(siteInput.value);
      if (!looksLikeSite(site)) {
        siteForm.classList.add("is-invalid");
        if (hint) hint.hidden = false;
        siteInput.focus();
        return;
      }
      siteForm.classList.remove("is-invalid");
      if (hint) hint.hidden = true;
      window.location.href = window.PSL_AUDIT
        ? window.PSL_AUDIT.url(place, site)
        : FALLBACK + "?utm_source=site&utm_medium=" + encodeURIComponent(place) + "&site=" + encodeURIComponent(site);
    });
    siteInput.addEventListener("input", function () {
      siteForm.classList.remove("is-invalid");
      if (hint) hint.hidden = true;
    });
  });
})();
