/*
  VISITOR REGION
  The audit price on this site is $99 for everyone. A separate local offer lives only on
  audit.postsearchlabs.com, and this site does not show it or link to it.

  This script only notes whether the visitor is in India, from the device time zone
  (no location lookup is made and nothing is sent anywhere). leads.js saves that with
  an order as the country. For testing, open a page with ?region=in or ?region=intl;
  that choice is remembered in the browser until you open the other one.
*/
(function () {
  var KEY = "psl_region_test";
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
  window.PSL_AUDIT = { region: region, price: "$99" };
})();
