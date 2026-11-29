/*
  AUDIT PRICE BY REGION
  Visitors in India see ₹99 and pay with Razorpay on the home page. Everyone else sees $99;
  their order is saved and we email the payment link. leads.js reads the region from here.

  How the region is chosen:
  The device time zone. India's time zone means India; every other time zone, in any
  country, is international. No location lookup is made and nothing is sent anywhere.
  Visitors are not shown a way to switch. For testing, open a page with ?region=in or
  ?region=intl; that choice is remembered in the browser until you open the other one.

  In the HTML, wrap India text in class "p-in" and the other text in class "p-intl"
  (for whole blocks, such as form fields: "only-in" and "only-intl").
  This script runs in the <head>, so the right one shows from the first paint.
  Without JavaScript the international ($99) version shows.
*/
(function () {
  var KEY = "psl_region_test"; // renamed, so a choice saved by the old visitor switch is ignored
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
  window.PSL_AUDIT = { region: region, price: region === "in" ? "₹99" : "$99" };
})();
