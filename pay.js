/* LinkedIn Visibility Academy checkout.
   Add one line to any page:  <script src="https://courses.glorianorvor.com/pay.js" defer></script>
   Then any link to the old Paystack page, or any element with data-lva-pay="USD" or data-lva-pay="GHS",
   opens payment right on the page. After payment the buyer goes to the onboarding questions. */
(function () {
  var CFG = {
    paystackKey: "pk_live_ced0a82e95e51f80353aff57558395c9d79debff",
    course: "linkedin-visibility-course",
    prices: { USD: 99, GHS: 980 },
    fn: "https://hvuksdrxruvstvbgtyxe.supabase.co/functions/v1/checkout-complete",
    discountFn: "https://hvuksdrxruvstvbgtyxe.supabase.co/functions/v1/discount-check",
    site: "https://courses.glorianorvor.com",
  };
  var s = document.currentScript;
  if (s && s.dataset.key) CFG.paystackKey = s.dataset.key;
  if (s && s.src) CFG.site = new URL(s.src).origin;
  if (s && s.dataset.site) CFG.site = s.dataset.site;
  // Hidden GHS 1 test: open any page with #lvatest=CODE (works only while the TEST_CODE secret exists).
  var TEST = (/[#&]lvatest=([A-Za-z0-9]{8,64})/.exec(location.hash) || [])[1] || "";
  if (TEST) CFG.prices = { USD: CFG.prices.USD, GHS: 1 };
  var price = { USD: CFG.prices.USD, GHS: CFG.prices.GHS }, code = "";

  var css = "#lvapay{position:fixed;inset:0;z-index:99999;background:rgba(8,14,40,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Helvetica,Arial,sans-serif}" +
    "#lvapay .b{background:#1C2A63;color:#fff;border-radius:18px;max-width:440px;width:100%;padding:28px;box-shadow:0 20px 60px rgba(0,0,0,.4)}" +
    "#lvapay h3{margin:0 0 4px;font-size:24px}#lvapay p{margin:0 0 18px;color:#D6DEFF;font-size:15px;line-height:1.5}" +
    "#lvapay label{display:block;font-size:13px;color:#AEB9E8;margin:12px 0 6px}" +
    "#lvapay input{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:12px;border:1px solid #2A3A7A;background:#0E1633;color:#fff;font-size:16px}" +
    "#lvapay .t{display:flex;gap:8px;margin:6px 0 4px}#lvapay .t button{flex:1;padding:12px;border-radius:12px;border:2px solid #2A3A7A;background:transparent;color:#fff;font-size:15px;cursor:pointer}" +
    "#lvapay .t button.on{border-color:#FFC93C;background:rgba(255,201,60,.12)}" +
    "#lvapay .go{margin-top:20px;width:100%;padding:15px;border:0;border-radius:999px;background:#FFC93C;color:#1C2A63;font-weight:700;font-size:17px;cursor:pointer}" +
    "#lvapay .x{float:right;background:none;border:0;color:#AEB9E8;font-size:26px;cursor:pointer;line-height:1}" +
    "#lvapay .d{display:flex;gap:8px}#lvapay .d input{flex:1}#lvapay .d button{padding:0 16px;border-radius:12px;border:1px solid #FFC93C;background:transparent;color:#FFC93C;font-size:15px;cursor:pointer}" +
    "#lvapay .ok{color:#9BE7B0;font-size:13px;margin-top:6px;min-height:16px}" +
    "#lvapay .e{color:#FFB4B4;font-size:14px;margin-top:12px;min-height:18px}#lvapay small{display:block;color:#AEB9E8;margin-top:12px;font-size:12px;text-align:center}";

  function loadPaystack(cb) {
    if (window.PaystackPop) return cb();
    var t = document.createElement("script"); t.src = "https://js.paystack.co/v1/inline.js"; t.onload = cb;
    t.onerror = function () { err("Payment could not load. Check your connection and try again."); };
    document.head.appendChild(t);
  }
  function ref() {
    var m = /(?:^|; )lva_ref=([^;]+)/.exec(document.cookie);
    var q = new URLSearchParams(location.search).get("ref");
    var r = q || (m && decodeURIComponent(m[1])) || "";
    try { var st = JSON.parse(localStorage.getItem("lva_ref") || "null"); if (!r && st) r = st.ref; } catch (e) {}
    return /^[a-z0-9]{2,40}$/i.test(r) ? r.toLowerCase() : "";
  }
  var cur = "USD", box;
  function err(m) { var e = box && box.querySelector(".e"); if (e) e.textContent = m; }
  function close() { if (box) box.remove(); box = null; }
  function setCur(c) {
    cur = c;
    box.querySelectorAll(".t button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === c); });
    var p = price[c], tb = box.querySelectorAll(".t button");
    tb[0].textContent = "Card, " + (price.USD == null ? "not with this code" : "$" + price.USD);
    tb[1].textContent = "Ghana, " + (price.GHS == null ? "not with this code" : "GHS " + price.GHS);
    box.querySelector(".go").textContent = p == null ? "This code does not work for this option" : c === "USD" ? "Pay $" + p + " by card" : "Pay GHS " + p + " with Mobile Money or card";
    box.querySelector(".go").disabled = p == null;
  }
  function open(c) {
    if (!document.getElementById("lvapaycss")) { var st = document.createElement("style"); st.id = "lvapaycss"; st.textContent = css; document.head.appendChild(st); }
    close();
    box = document.createElement("div"); box.id = "lvapay";
    box.innerHTML = '<div class="b" role="dialog" aria-modal="true" aria-label="Enroll"><button class="x" aria-label="Close">&times;</button>' +
      "<h3>Join the Academy</h3><p>Pay securely with Paystack. Your access is ready the moment you pay.</p>" +
      '<div class="t"><button type="button" data-c="USD">Card, $' + CFG.prices.USD + '</button><button type="button" data-c="GHS">Ghana, GHS ' + CFG.prices.GHS + "</button></div>" +
      '<label for="lvan">Full name</label><input id="lvan" autocomplete="name">' +
      '<label for="lvae">Email address</label><input id="lvae" type="email" autocomplete="email">' +
      '<label for="lvaw">WhatsApp number with country code</label><input id="lvaw" type="tel" autocomplete="tel" placeholder="+233...">' +
      '<label for="lvad">Discount code (optional)</label><div class="d"><input id="lvad" autocomplete="off" style="text-transform:uppercase"><button type="button" class="ap">Apply</button></div><div class="ok"></div>' +
      '<button class="go" type="button"></button><div class="e"></div><small>Secured by Paystack</small></div>';
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector(".x").onclick = close;
    box.querySelectorAll(".t button").forEach(function (b) { b.onclick = function () { setCur(b.dataset.c); }; });
    setCur(c === "GHS" ? "GHS" : "USD");
    box.querySelector(".go").onclick = pay;
    box.querySelector(".ap").onclick = applyCode;
    box.querySelector("#lvad").onkeydown = function (e) { if (e.key === "Enter") applyCode(); };
    loadPaystack(function () {});
    setTimeout(function () { box && box.querySelector("#lvan").focus(); }, 50);
  }
  function applyCode() {
    var c = box.querySelector("#lvad").value.trim().toUpperCase(), ok = box.querySelector(".ok");
    if (!c) { code = ""; price = { USD: CFG.prices.USD, GHS: CFG.prices.GHS }; ok.textContent = ""; err(""); return setCur(cur); }
    ok.textContent = "Checking..."; err("");
    fetch(CFG.discountFn, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: c, course_slug: CFG.course }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.ok) { code = ""; price = { USD: CFG.prices.USD, GHS: CFG.prices.GHS }; ok.textContent = ""; err(d.error || "That discount code is not valid."); return setCur(cur); }
        code = d.code; price = { USD: d.prices.USD, GHS: d.prices.GHS };
        ok.textContent = "Code " + code + " applied.";
        setCur(price[cur] == null ? (cur === "USD" ? "GHS" : "USD") : cur);
      }, function () { ok.textContent = ""; err("We could not check that code. Try again."); });
  }
  function pay() {
    var name = box.querySelector("#lvan").value.trim(), email = box.querySelector("#lvae").value.trim().toLowerCase(), wa = box.querySelector("#lvaw").value.trim();
    if (name.length < 2) return err("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err("Please enter a valid email address.");
    if (wa.replace(/\D/g, "").length < 8) return err("Please enter your WhatsApp number.");
    err("");
    loadPaystack(function () {
      var reference = "LVA" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 8).toUpperCase();
      var h = PaystackPop.setup({
        key: CFG.paystackKey, email: email, amount: Math.round(price[cur] * 100), currency: cur, ref: reference,
        channels: cur === "GHS" ? ["mobile_money", "card"] : ["card"],
        metadata: { course_slug: CFG.course, test_code: TEST || undefined, discount_code: code || undefined, full_name: name, phone: wa, source: location.hostname, ref_code: ref(),
          custom_fields: [{ display_name: "Name", variable_name: "full_name", value: name }, { display_name: "WhatsApp", variable_name: "phone", value: wa }] },
        callback: function (r) { done(r.reference || reference, email); },
        onClose: function () {},
      });
      h.openIframe();
    });
  }
  function done(reference, email) {
    if (box) box.querySelector(".b").innerHTML = "<h3>Payment received</h3><p>Setting up your access. One moment...</p>";
    var go = function () { location.href = CFG.site + "/start?ref=" + encodeURIComponent(reference) + "&e=" + encodeURIComponent(email); };
    fetch(CFG.fn, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference: reference }) })
      .then(go, go);
  }
  window.LVAPay = { open: open };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-lva-pay], a[href*='paystack.com/buy/linkedin-visibility'], a[href*='paystack.com/buy/the-linkedin-visibility']");
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    open(a.getAttribute("data-lva-pay") || "USD");
  }, true);
})();
