/*
  AUDIT ORDER (home page, the card in the "AI visibility audit" section)
  The whole order happens on this page, in two steps inside the card:
    1. The visitor types their website (in the card, or in the box in the hero).
    2. They add their details and pay.

  The region comes from geo.js:
    India (₹99)          → the order is saved and Razorpay's payment window opens on this page.
                           Supabase table: audit_orders. The Razorpay keys live in Supabase
                           (Edge Function "audit-checkout"), never in this file.
    Everyone else ($99)  → the order is saved and we email the payment link.
                           Supabase table: audit_orders_intl.

  The key below is Supabase's public "publishable" key. It can only add an order;
  it cannot read, change or delete anything.
  The old free-check form saved to the table website_leads. Nothing writes to it now.
*/
(function () {
  var SUPABASE_URL = "https://jbthimqagqthsoraffyl.supabase.co";
  var SUPABASE_KEY = "sb_publishable_M4MbmkOciErD-UV8A9GSMw_BEWVk7rj";
  var CHECKOUT_URL = SUPABASE_URL + "/functions/v1/audit-checkout";
  var BRAND_LOGO = "https://postsearchlabs.com/apple-touch-icon.png";
  var BRAND_COLOR = "#F2542D";

  var india = !!(window.PSL_AUDIT && window.PSL_AUDIT.region === "in");
  var PRICE = india ? "₹99" : "$99";
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

  function clean(v, max) { return String(v || "").trim().replace(/\s+/g, " ").slice(0, max); }
  function normSite(v) {
    v = clean(v, 300);
    if (v && !/^https?:\/\//i.test(v)) v = "https://" + v;
    return v;
  }
  function looksLikeSite(v) { return /^https?:\/\/[^\s\/.]+(\.[^\s\/.]+)*\.[a-z]{2,}([\/?#]\S*)?$/i.test(v); }
  function phoneDigits(v) { return String(v || "").replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  var card = document.querySelector("[data-audit-order]");
  var form = card && card.querySelector("[data-order-form]");
  if (!card || !form) return;

  var field = function (name) { return form.elements.namedItem(name); };
  var errorBox = form.querySelector(".lead__error");
  var button = form.querySelector(".lead__submit");
  var payLabel = form.querySelector("[data-pay-label]");
  var doneSaved = card.querySelector('[data-done="saved"]');
  var donePaid = card.querySelector('[data-done="paid"]');
  var stepOneParts = card.querySelectorAll("[data-step-one]");
  var openedAt = Date.now();
  var pendingOrder = null;

  /* ---------- Step 1 → step 2 ---------- */
  function openStepTwo(site, focus) {
    field("website").value = site;
    Array.prototype.forEach.call(stepOneParts, function (el) { el.hidden = true; });
    card.classList.add("is-step2");
    form.hidden = false;
    if (focus) setTimeout(function () {
      try { field("full_name").focus({ preventScroll: true }); } catch (err) {}
    }, reduceMotion() ? 0 : 500);
  }

  // The website boxes: the one in the hero and the one in the card
  Array.prototype.forEach.call(document.querySelectorAll("[data-site-form]"), function (siteForm) {
    var siteInput = siteForm.elements.namedItem("website");
    var hint = siteForm.parentElement.querySelector("[data-site-hint]");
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
      openStepTwo(site, true);
      if (!card.contains(siteForm)) {
        var target = document.querySelector("#audit .audit__grid") || card;
        target.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
      }
    });
    siteInput.addEventListener("input", function () {
      siteForm.classList.remove("is-invalid");
      if (hint) hint.hidden = true;
    });
  });

  /* ---------- Step 2: details and payment ---------- */
  function fail(message, el) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    if (el) { el.setAttribute("aria-invalid", "true"); el.focus(); }
  }
  Array.prototype.forEach.call(form.querySelectorAll("input, select"), function (el) {
    el.addEventListener("input", function () { el.removeAttribute("aria-invalid"); errorBox.hidden = true; });
    el.addEventListener("change", function () { el.removeAttribute("aria-invalid"); });
  });

  function campaignTags() {
    var out = {};
    try {
      var p = new URLSearchParams(window.location.search);
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "ref"].forEach(function (k) {
        var v = p.get(k);
        if (v) out[k] = v.slice(0, 120);
      });
    } catch (e) {}
    return out;
  }

  function setBusy(text) { button.disabled = true; payLabel.textContent = text; }
  function resetButton() { button.disabled = false; payLabel.textContent = "Continue to pay " + PRICE; }

  function showDone(box, text) {
    if (text) box.querySelector("[data-done-text]").textContent = text;
    form.hidden = true;
    doneSaved.hidden = true; donePaid.hidden = true;
    box.hidden = false;
    card.classList.add("is-done");
    box.focus();
  }
  function firstName(data) { return clean(data.full_name, 120).split(" ")[0] || "there"; }
  function savedWithoutPayment(data) {
    showDone(doneSaved, india
      ? "Thanks, " + firstName(data) + ". We'll send your ₹99 payment link on WhatsApp (" + data.phone + ") shortly."
      : "Thanks, " + firstName(data) + ". We'll email your secure $99 payment link to " + data.email + " shortly.");
  }

  function post(url, body) {
    return fetch(url, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (res) { return res.json(); });
  }
  function insert(table, row) {
    return fetch(SUPABASE_URL + "/rest/v1/" + table, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" },
      body: JSON.stringify(row)
    }).then(function (res) { if (!res.ok) throw new Error("Status " + res.status); });
  }

  // Razorpay's script loads when the visitor reaches step two, so the payment window opens fast.
  var checkoutScript = null;
  function loadCheckout() {
    if (window.Razorpay) return Promise.resolve();
    if (checkoutScript) return checkoutScript;
    checkoutScript = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { checkoutScript = null; reject(new Error("checkout script")); };
      document.head.appendChild(s);
    });
    return checkoutScript;
  }
  if (india) form.addEventListener("focusin", function () { loadCheckout().catch(function () {}); }, { once: true });

  function openCheckout(order, data) {
    setBusy("Opening secure payment…");
    return loadCheckout().then(function () {
      var checkout = new window.Razorpay({
        key: order.key_id,
        order_id: order.razorpay_order_id,
        amount: order.amount,
        currency: order.currency,
        name: "PostSearchLabs",
        description: "₹99 AI Visibility Audit",
        image: BRAND_LOGO,
        prefill: { name: data.full_name, email: data.email, contact: data.phone },
        notes: { order_id: order.order_id, website: data.website },
        theme: { color: BRAND_COLOR },
        retry: { enabled: true },
        modal: {
          confirm_close: true,
          ondismiss: function () {
            resetButton();
            fail("Payment not completed. Press the button to try again; your details are saved.");
          }
        },
        handler: function (resp) {
          setBusy("Confirming payment…");
          post(CHECKOUT_URL, {
            action: "verify",
            order_id: order.order_id,
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature
          }).catch(function () {}).then(function () {
            // Razorpay has taken the payment. If the check above failed, the webhook marks the order paid.
            pendingOrder = null;
            showDone(donePaid);
          });
        }
      });
      checkout.open();
    }).catch(function () {
      // The payment window could not load (blocked or offline). The order is saved, so fall back.
      savedWithoutPayment(data);
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.hidden = true;

    // Bots fill the hidden field or submit instantly. Drop them quietly.
    if (field("company_fax").value || Date.now() - openedAt < 2500) return;

    var data = {
      website: normSite(field("website").value),
      full_name: clean(field("full_name").value, 120),
      email: clean(field("email").value, 254).toLowerCase(),
      stage: clean(field("stage").value, 80) || null,
      product: clean(field("product").value, 300) || null,
      page: window.location.pathname.slice(0, 200),
      referrer: document.referrer ? document.referrer.slice(0, 500) : null,
      utm: campaignTags()
    };
    var digits = phoneDigits(field("phone").value);
    if (india) data.phone = "+91" + digits; else data.country = clean(field("country").value, 80);

    if (!looksLikeSite(data.website)) return fail("Please enter your company website, for example https://yourstartup.com.", field("website"));
    if (!data.full_name) return fail("Please enter your name.", field("full_name"));
    if (!EMAIL_RE.test(data.email)) return fail("Please enter a valid work email.", field("email"));
    if (india && !/^[6-9]\d{9}$/.test(digits)) return fail("Please enter a 10-digit WhatsApp number.", field("phone"));
    if (!india && data.country.length < 2) return fail("Please enter your country.", field("country"));
    if (!data.stage) return fail("Please choose your company stage.", field("stage"));

    if (!india) {
      setBusy("Saving…");
      insert("audit_orders_intl", data).then(function () {
        savedWithoutPayment(data);
      }).catch(function () {
        resetButton();
        fail("Sorry, that didn't go through. Please check your connection and try again in a minute.");
      });
      return;
    }

    // India. Same details as an order already started here (the payment window was closed)? Reopen it.
    var fingerprint = [data.website, data.full_name, data.email, data.phone, data.stage, data.product].join("|");
    if (pendingOrder && pendingOrder.fingerprint === fingerprint) { openCheckout(pendingOrder, data); return; }

    setBusy("Saving…");
    loadCheckout().catch(function () {});
    post(CHECKOUT_URL, Object.assign({ action: "create" }, data)).then(function (r) {
      if (!r.ok) throw new Error("create failed");
      if (!r.gateway) return savedWithoutPayment(data);
      pendingOrder = {
        fingerprint: fingerprint, order_id: r.order_id, razorpay_order_id: r.razorpay_order_id,
        key_id: r.key, amount: r.amount, currency: r.currency
      };
      return openCheckout(pendingOrder, data);
    }).catch(function () {
      // Payment service unreachable: save the order the simple way so the lead is never lost.
      return insert("audit_orders", data).then(function () { savedWithoutPayment(data); });
    }).catch(function () {
      resetButton();
      fail("Sorry, that didn't go through. Please check your connection and try again in a minute.");
    });
  });
})();
