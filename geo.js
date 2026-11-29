/*
  AUDIT PRICE BY REGION
  Visitors in India see ₹99 and go to the India audit page. Everyone else sees $99 and
  goes to the international audit page.

  How the region is chosen, in order:
  1. A link with ?region=in or ?region=intl (also remembered for later visits).
  2. The visitor's own earlier choice (the "In India? / Not in India?" switch).
  3. The device time zone: India's time zone means India. No location lookup is made
     and nothing is sent anywhere.

  In the HTML, wrap the India text in class "p-in" and the other text in class "p-intl".
  This script runs in the <head>, so the right one shows from the first paint.
  Without JavaScript the international ($99) version shows.
*/
(function () {
  var URLS = {
    "in": "https://audit.postsearchlabs.com/",
    "intl": "https://buildwithayanc-png.github.io/postsearchlabs-audit-global/"
  };
  var KEY = "psl_region";
  var region = "intl";
  try {
    var asked = new URLSearchParams(window.location.search).get("region");
    var saved = window.localStorage.getItem(KEY);
    if (asked === "in" || asked === "intl") {
      region = asked;
      window.localStorage.setItem(KEY, asked);
    } else if (saved === "in" || saved === "intl") {
      region = saved;
    } else {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (zone === "Asia/Kolkata" || zone === "Asia/Calcutta") region = "in";
    }
  } catch (e) {}
  document.documentElement.setAttribute("data-region", region);

  // The address of the audit page for this visitor, with the website they typed (if any).
  function auditUrl(medium, site) {
    var url = URLS[region] + "?utm_source=site&utm_medium=" + encodeURIComponent(medium || "cta");
    if (site) url += "&site=" + encodeURIComponent(site);
    return url;
  }
  window.PSL_AUDIT = { region: region, price: region === "in" ? "₹99" : "$99", url: auditUrl };

  document.addEventListener("DOMContentLoaded", function () {
    // Links that go straight to the audit page
    Array.prototype.forEach.call(document.querySelectorAll("[data-audit-link]"), function (a) {
      a.href = auditUrl(a.getAttribute("data-audit-link"));
    });
    // "In India?" / "Not in India?" switch
    Array.prototype.forEach.call(document.querySelectorAll("[data-region-switch]"), function (btn) {
      btn.addEventListener("click", function () {
        try { window.localStorage.setItem(KEY, region === "in" ? "intl" : "in"); } catch (e) {}
        // Drop any ?region= from the address, or it would undo the choice on reload.
        var here = new URL(window.location.href);
        here.searchParams.delete("region");
        if (here.href === window.location.href) window.location.reload();
        else window.location.replace(here.href);
      });
    });
  });
})();
