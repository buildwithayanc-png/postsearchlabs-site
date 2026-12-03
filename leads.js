/*
  FREE AI VISIBILITY CHECK + FULL BREAKDOWN ORDER (home page, the card in the #audit section)

  Everything happens inside the card:
    1. The visitor types their website (in the card, or in the box in the hero).
    2. We scan their live site and show a real score, which AI engines can read the site,
       and three findings. The other findings are locked.
    3. To unlock the full breakdown ($99) they add their name and email. The order is saved.
    4. They pay $99 with PayPal (or a card) right in the card. If PayPal cannot load, or they
       choose to pay later, we email the payment link instead.
       The breakdown arrives within 48 hours of payment.

  PayPal: the Client ID below is public and safe to show. The Secret lives only in Vercel
  (project psl-ai-check). The price is set on that server (api/paypal.js), not here, and a
  payment only counts once PayPal confirms it there.

  The scan runs on our own small service (CHECK_URL, the "psl-ai-check" project on Vercel).
  It reads only public pages of the site that was typed in.

  Orders are saved to the Supabase table audit_orders_intl, the same table the $99 landing
  page uses. The key below is Supabase's public "publishable" key. It can only add an order;
  it cannot read, change or delete anything.

  The price on this site is $99 for everyone. A separate local offer lives only on
  audit.postsearchlabs.com and is not mentioned here.
*/
(function () {
  var SUPABASE_URL = "https://jbthimqagqthsoraffyl.supabase.co";
  var SUPABASE_KEY = "sb_publishable_M4MbmkOciErD-UV8A9GSMw_BEWVk7rj";
  var TABLE = "audit_orders_intl";
  var SERVICE = "https://psl-ai-check.vercel.app";
  // When the site is opened on this computer for testing, use the test copy of the service.
  if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) SERVICE = "http://localhost:4174";
  var CHECK_URL = SERVICE + "/api/check";
  var PAY_URL = SERVICE + "/api/paypal";
  var PAYPAL_CLIENT_ID = "BAACyN6TwP-L806Q3nOXsbrtAhfMUaSzkykNaZQvzsJIhxITOwE6vyAlyTbArLu2jhS1d3sYcmuJ-BRidI";

  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

  function clean(v, max) { return String(v || "").trim().replace(/\s+/g, " ").slice(0, max); }
  function domainOf(v) {
    return clean(v, 300).toLowerCase().replace(/^https?:\/\//, "").replace(/[\/?#].*$/, "").replace(/^www\./, "");
  }
  function looksLikeDomain(d) { return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(d); }
  function reduceMotion() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var card = document.querySelector("[data-ai-check]");
  var form = card && card.querySelector("[data-order-form]");
  if (!card || !form) return;

  var states = {};
  Array.prototype.forEach.call(card.querySelectorAll("[data-state]"), function (n) { states[n.getAttribute("data-state")] = n; });
  var q = function (sel) { return card.querySelector(sel); };
  var field = function (name) { return form.elements.namedItem(name); };
  var errorBox = form.querySelector(".lead__error");
  var button = form.querySelector(".lead__submit");
  var payLabel = form.querySelector("[data-pay-label]");
  var PAY_TEXT = payLabel.textContent;
  var openedAt = Date.now();
  var result = null;   // the last scan
  var domain = "";

  function show(name) {
    Object.keys(states).forEach(function (k) { states[k].hidden = k !== name; });
    card.setAttribute("data-showing", name);
  }

  /* ---------- 1 → 2: scan the site ---------- */
  var STEPS = ["Reading your home page", "Checking which AI engines may read it", "Looking for what AI needs to quote you", "Working out your score"];
  var stepTimer = null;
  function startSteps() {
    var list = q("[data-scan-steps]");
    list.textContent = "";
    STEPS.forEach(function (t) { list.appendChild(el("li", null, t)); });
    var i = 0;
    list.children[0].className = "is-on";
    clearInterval(stepTimer);
    stepTimer = setInterval(function () {
      if (i >= STEPS.length - 1) return clearInterval(stepTimer);
      list.children[i].className = "is-done";
      i += 1;
      list.children[i].className = "is-on";
    }, 900);
  }

  function scan(site) {
    domain = site;
    result = null;
    Array.prototype.forEach.call(card.querySelectorAll("[data-domain]"), function (n) { n.textContent = domain; });
    show("scan");
    startSteps();
    var started = Date.now();
    fetch(CHECK_URL + "?site=" + encodeURIComponent(domain))
      .then(function (res) { return res.json(); })
      .catch(function () { return { ok: false, error: "network" }; })
      .then(function (data) {
        // Let the steps play for a moment so the result does not flash in.
        var wait = Math.max(0, (reduceMotion() ? 0 : 2800) - (Date.now() - started));
        setTimeout(function () {
          clearInterval(stepTimer);
          if (data && data.ok) { result = data; renderResult(data); show("result"); }
          else scanFailed(data && data.error);
        }, wait);
      });
  }

  function scanFailed(reason) {
    var text = reason === "unreachable"
      ? "We couldn't open " + domain + ". Check the spelling, or your site may be blocking automated visits, which can keep AI engines out too."
      : reason === "busy"
        ? "That's a lot of checks in a short time. Please try again in a few minutes."
        : reason === "invalid"
          ? "That doesn't look like a website address. Try something like yourstartup.com."
          : "The check didn't go through. Please check your connection and try again.";
    q("[data-fail-text]").textContent = text;
    show("fail");
  }

  /* ---------- 2: the result ---------- */
  var MARK = { pass: "✓", partial: "!", fail: "✕" };
  var WORD = { pass: "Good", partial: "Needs work", fail: "Missing" };

  function renderResult(d) {
    q("[data-result-head]").setAttribute("data-tone", d.band.toLowerCase());
    q("[data-score]").textContent = d.score;
    q("[data-band]").textContent = d.band;
    q("[data-passed]").textContent = d.passed + " of " + d.total + " checks passed";
    var ring = q("[data-ring]");
    var length = 2 * Math.PI * 52;
    ring.style.strokeDasharray = length;
    ring.style.strokeDashoffset = length;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      ring.style.strokeDashoffset = length * (1 - d.score / 100);
    }); });

    var engines = q("[data-engines]");
    engines.textContent = "";
    d.engines.forEach(function (e) {
      var li = el("li", e.allowed ? "is-open" : "is-blocked");
      li.appendChild(el("span", "check__dot", e.allowed ? "✓" : "✕"));
      li.appendChild(document.createTextNode(e.name));
      li.appendChild(el("span", "sr-only", e.allowed ? " can read your site" : " is blocked from your site"));
      engines.appendChild(li);
    });

    var open = q("[data-open]");
    open.textContent = "";
    d.open.forEach(function (c) {
      var li = el("li", "is-" + c.status);
      li.appendChild(el("span", "check__mark", MARK[c.status]));
      var body = el("div");
      var top = el("p", "check__name", c.label);
      top.appendChild(el("span", "check__status", WORD[c.status]));
      body.appendChild(top);
      body.appendChild(el("p", "check__detail", c.detail));
      li.appendChild(body);
      open.appendChild(li);
    });

    var locked = q("[data-locked]");
    locked.textContent = "";
    d.locked.forEach(function (label) {
      var li = el("li");
      li.appendChild(el("span", "check__name", label));
      li.appendChild(el("span", "check__blur", "Result hidden"));
      locked.appendChild(li);
    });
    q("[data-locked-count]").textContent = d.locked.length + " more checks on your site";
  }

  /* ---------- The website boxes: the one in the hero and the one in the card ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-site-form]"), function (siteForm) {
    var siteInput = siteForm.elements.namedItem("website");
    var hint = siteForm.parentElement.querySelector("[data-site-hint]");
    siteForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var site = domainOf(siteInput.value);
      if (!looksLikeDomain(site)) {
        siteForm.classList.add("is-invalid");
        if (hint) hint.hidden = false;
        siteInput.focus();
        return;
      }
      siteForm.classList.remove("is-invalid");
      if (hint) hint.hidden = true;
      scan(site);
      if (!card.contains(siteForm)) {
        // On phones the card sits below the intro text, so go straight to the card.
        var target = (window.innerWidth >= 900 && document.querySelector("#audit .audit__grid")) || card;
        target.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
      }
    });
    siteInput.addEventListener("input", function () {
      siteForm.classList.remove("is-invalid");
      if (hint) hint.hidden = true;
    });
  });

  Array.prototype.forEach.call(card.querySelectorAll("[data-again]"), function (b) {
    b.addEventListener("click", function () {
      show("ask");
      var input = states.ask.querySelector('input[name="website"]');
      input.value = "";
      input.focus();
    });
  });
  q("[data-unlock]").addEventListener("click", function () {
    show("order");
    openedAt = Date.now();
    setTimeout(function () { try { field("full_name").focus({ preventScroll: true }); } catch (err) {} }, 50);
  });
  q("[data-back]").addEventListener("click", function () { show("result"); });

  /* ---------- 3: name and email, then the order is saved ---------- */
  function fail(message, input) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    if (input) { input.setAttribute("aria-invalid", "true"); input.focus(); }
  }
  Array.prototype.forEach.call(form.querySelectorAll("input"), function (input) {
    input.addEventListener("input", function () { input.removeAttribute("aria-invalid"); errorBox.hidden = true; });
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

  /* ---------- 4: pay with PayPal ---------- */
  function setAll(sel, text) {
    Array.prototype.forEach.call(card.querySelectorAll(sel), function (n) { n.textContent = text; });
  }
  function payLater() { show("done"); states.done.focus(); }
  q("[data-pay-later]").addEventListener("click", payLater);

  var sdk = null;
  function loadPayPal() {
    if (window.paypal && window.paypal.Buttons) return Promise.resolve();
    if (sdk) return sdk;
    sdk = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://www.paypal.com/sdk/js?client-id=" + PAYPAL_CLIENT_ID + "&currency=USD&intent=capture&components=buttons";
      s.async = true;
      s.onload = function () { (window.paypal && window.paypal.Buttons) ? resolve() : reject(new Error("paypal sdk")); };
      s.onerror = function () { sdk = null; reject(new Error("paypal sdk")); };
      document.head.appendChild(s);
    });
    return sdk;
  }
  function payPost(body) {
    return fetch(PAY_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (res) { return res.json(); });
  }

  function startPayment(data) {
    var box = q("[data-paypal]");
    var payError = q("[data-pay-error]");
    box.textContent = "";
    payError.hidden = true;
    loadPayPal().then(function () {
      show("pay");
      states.pay.focus();
      return window.paypal.Buttons({
        style: { layout: "vertical", shape: "pill", label: "pay", height: 48 },
        createOrder: function () {
          payError.hidden = true;
          return payPost({ action: "create", email: data.email, website: domain }).then(function (r) {
            if (!r.ok) throw new Error(r.error || "create");
            return r.id;
          });
        },
        onApprove: function (approved) {
          return payPost({ action: "capture", id: approved.orderID }).then(function (r) {
            if (!r.ok) throw new Error(r.error || "capture");
            show("paid");
            states.paid.focus();
          });
        },
        onError: function () {
          payError.textContent = "The payment didn't go through and you have not been charged. Please try again, or ask us to email you the payment link.";
          payError.hidden = false;
        }
      }).render(box);
    }).catch(function () {
      // PayPal could not load (blocked or offline). The order is saved, so we email the link.
      payLater();
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorBox.hidden = true;

    // Bots fill the hidden field or submit instantly. Drop them quietly.
    if (field("company_fax").value || Date.now() - openedAt < 1500) return;

    var india = !!(window.PSL_AUDIT && window.PSL_AUDIT.region === "in");
    var tags = campaignTags();
    tags.source = "free_ai_check";
    if (result) { tags.free_score = result.score; tags.free_band = result.band; }

    var data = {
      website: "https://" + domain,
      full_name: clean(field("full_name").value, 120),
      email: clean(field("email").value, 254).toLowerCase(),
      country: india ? "India" : "Not asked",
      stage: "Not asked",
      product: null,
      page: window.location.pathname.slice(0, 200),
      referrer: document.referrer ? document.referrer.slice(0, 500) : null,
      utm: tags
    };

    if (!data.full_name) return fail("Please enter your name.", field("full_name"));
    if (!EMAIL_RE.test(data.email)) return fail("Please enter a valid email address.", field("email"));

    button.disabled = true;
    payLabel.textContent = "Saving…";
    fetch(SUPABASE_URL + "/rest/v1/" + TABLE, {
      method: "POST",
      headers: { "apikey": SUPABASE_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error("Status " + res.status);
      setAll("[data-done-name]", data.full_name.split(" ")[0] || "there");
      setAll("[data-done-email]", data.email);
      startPayment(data);
    }).catch(function () {
      button.disabled = false;
      payLabel.textContent = PAY_TEXT;
      fail("Sorry, that didn't go through. Please check your connection and try again in a minute.");
    });
  });
})();
