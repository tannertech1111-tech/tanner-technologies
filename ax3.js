/* Tanner Technologies site helper: website assistant + small page upgrades. No outside services except the existing FormSubmit form. */
(function () {
  "use strict";
  var C = window.AX3 || {};
  var BASE = C.base || "/tanner-technologies/";
  var PHONE = C.phone || "(260) 564-4310", TEL = C.tel || "+12605644310", MAIL = C.email || "";
  var ACTION = C.action || (MAIL ? "https://formsubmit.co/" + MAIL : "");
  var TYPES = [["Barbers and salons", "barbers-salons"], ["Restaurants and cafés", "restaurants-cafes"], ["Plumbers and HVAC", "plumbers-hvac"],
    ["Auto repair", "auto-repair"], ["Dentists and clinics", "dentists-clinics"], ["Landscapers", "landscapers"], ["Shops and boutiques", "shops-boutiques"], ["Gyms and studios", "gyms-studios"]];
  function slugOf(label) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === label || TYPES[i][1] === label) return TYPES[i][1]; return ""; }
  function sampleUrl(name, type, look) {
    var q = new URLSearchParams(); if (name) q.set("name", String(name).slice(0, 40)); q.set("look", look || "bold");
    return BASE + "demos/" + (slugOf(type) || "barbers-salons") + "/?" + q;
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function count(ev) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: ev, event: true }); } catch (e) {} }
  function el(tag, attrs, text) {
    var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (text != null) e.textContent = text; return e;
  }
  function post(data) {
    return fetch(ACTION.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); }).then(function (j) { if (String(j.success) !== "true") throw new Error("not sent"); return j; });
  }

  /* ---------- 1. after a preview request: instant sample with their name ---------- */
  function sampleAfterSend(f) {
    var st = f.querySelector(".fstatus"); if (!st) return; var info = {};
    f.addEventListener("submit", function () {
      var b = f.querySelector("[name=business]"), t = f.querySelector("[name=type]");
      info = { name: b ? b.value.trim() : "", type: t ? t.value : "" };
    }, true);
    new MutationObserver(function () {
      if (!/\bok\b/.test(st.className) || f.querySelector(".ax-sample") || !info.name || !slugOf(info.type)) return;
      var a = el("a", { "class": "btn dark ax-sample", href: sampleUrl(info.name, info.type), target: "_blank", rel: "noopener" }, "While you wait: see a sample with " + info.name + " on it");
      st.parentNode.insertBefore(a, st.nextSibling); count("form-sample-link");
    }).observe(st, { attributes: true, attributeFilter: ["class"] });
  }
  document.querySelectorAll("form.f[data-ajax], #esForm").forEach(sampleAfterSend);

  /* ---------- 1b. see a quick preview before sending ---------- */
  var NOTE = "This quick preview is made automatically, just to show you what I can do. Your real preview gets built around your business, with your services, hours, photos and details, and it'll look a lot better.";
  document.querySelectorAll("form.f[data-ajax]").forEach(function (f) {
    var biz = f.querySelector("[name=business]"), typ = f.querySelector("select[name=type]"), sub = f.querySelector("button[type=submit]");
    if (!biz || !typ || !sub || f.querySelector(".axp-btn")) return;
    var btn = el("button", { type: "button", "class": "btn axp-btn" }, "See a quick preview first");
    var box = el("div", { "class": "axp", hidden: "" }), timer;
    sub.parentNode.insertBefore(btn, sub); sub.parentNode.insertBefore(box, sub);
    function url() { var t = typ.value; return sampleUrl(biz.value.trim(), slugOf(t) ? t : "shops-boutiques"); }
    function show() {
      if (!biz.value.trim()) { biz.focus(); biz.setCustomValidity("Type your business name to see your preview"); biz.reportValidity(); biz.setCustomValidity(""); return; }
      box.textContent = ""; box.hidden = false;
      box.appendChild(el("p", { "class": "axp-note" }, NOTE));
      var fr = el("iframe", { title: "Quick preview of your website", src: url(), loading: "lazy" }); box.appendChild(fr);
      var row = el("p", { "class": "axp-row" }); row.appendChild(el("a", { href: url(), target: "_blank", rel: "noopener" }, "Open it full screen"));
      row.appendChild(document.createTextNode(" · Like it? Send your details below and I'll build the real one."));
      box.appendChild(row); btn.textContent = "Update my preview"; count("preview-before-send");
    }
    btn.addEventListener("click", show);
    [biz, typ].forEach(function (x) { x.addEventListener(x === typ ? "change" : "input", function () {
      if (box.hidden) return; clearTimeout(timer); timer = setTimeout(function () {
        var fr = box.querySelector("iframe"), a = box.querySelector(".axp-row a"); if (fr && biz.value.trim()) { fr.src = url(); a.href = url(); } }, 600); }); });
  });

  /* ---------- 2. "type your business name" forms ---------- */
  document.querySelectorAll("form.nametry").forEach(function (f) {
    var t = f.querySelector("select"); if (!t) return;
    var set = function () { f.action = BASE + "demos/" + t.value + "/"; }; t.addEventListener("change", set); set();
    f.addEventListener("submit", function () { count("name-try"); });
  });

  /* ---------- 3. samples page: phone/computer preview follows the name and style ---------- */
  (function () {
    var n = document.getElementById("mkName"), t = document.getElementById("mkType"), fr = document.getElementById("fr"), sel = document.getElementById("frSel");
    if (!(n && t && fr)) return; var timer;
    function upd() {
      clearTimeout(timer); timer = setTimeout(function () {
        var l = document.querySelector("input[name=look]:checked"), v = (n.value || "").trim();
        fr.src = sampleUrl(v === "Your Business" ? "" : v, t.value, l ? l.value : "bold"); if (sel) sel.value = t.value;
      }, 450);
    }
    n.addEventListener("input", upd); t.addEventListener("change", upd);
    document.querySelectorAll("input[name=look]").forEach(function (r) { r.addEventListener("change", upd); });
  })();

  /* ---------- 4. checkup: email me my fix list ---------- */
  (function () {
    var f = document.getElementById("ckLead"); if (!f || !ACTION) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var st = f.querySelector(".fstatus"), b = f.querySelector("button"), o = {};
      new FormData(f).forEach(function (v, k) { o[k] = v; }); if (o._honey) return;
      var sc = document.getElementById("sc"), fixes = [];
      document.querySelectorAll("#fix li").forEach(function (li) { fixes.push(li.textContent); });
      o.score = sc ? sc.textContent : ""; o.fix_first = fixes.join("; ") || "None, all good"; o.page = location.pathname; o.ref = ls("ax-ref") || "";
      b.disabled = true; b.textContent = "Sending…";
      post(o).then(function () { st.className = "fstatus ok"; st.textContent = "Sent! Tanner will email you your fix list."; b.textContent = "Sent"; count("checkup-lead"); })
        .catch(function () { st.className = "fstatus err"; st.textContent = "That didn't go through. Call or text " + PHONE + "."; b.disabled = false; b.textContent = "Email me my fix list"; });
    });
  })();

  /* ---------- 5. website assistant ---------- */
  if (C.noBot || document.documentElement.lang === "es") return;
  var OFFER = C.offer || "";
  var A = {
    greet: "Hi! I'm Tanner's website helper, an automated assistant. I can explain how it works, what it costs, or start your free preview.",
    how: "Here's how it works:\n1. Tell me about your business. It takes about a minute.\n2. Tanner builds a private preview of your homepage from what's already public about your business, and emails you the link.\n3. You ask for any changes. If it's not for you, you owe nothing.\n4. When you love it, you pay $500 and it goes live. Tanner keeps it running.",
    cost: "A website is $500 to build, and you only pay when it's finished and you love it. After that it's $30 a month for hosting, security updates and small changes like new hours, prices or photos. Want it as a phone app too? That's $500 more, plus $30 a month for the app, so $60 a month for both.",
    monthly: "The website plan is $30 a month (the app plan is another $30 if you add the app). It covers hosting (your site stays online and fast), security and software updates, small changes such as new hours, prices, photos or text, and a real person to ask: Tanner. You can cancel any time by letting him know.",
    risk: "The preview is free. Tanner builds your site first, and you only pay once it's finished and you're happy with it. If you don't want it, you owe nothing.",
    included: "Every site comes with:\n• Pages built for phones first\n• Google setup: page titles, descriptions and your business details\n• Tap to call and one tap for directions\n• A contact form, so customers can message you any time\n• Hosting and updates\n• Your hours, menu or services front and center",
    google: "Every site is set up for search engines: page titles, descriptions and your business details. Pairing it with a free Google Business Profile helps local customers find you, and Tanner can set that up too. Nobody can honestly promise the top spot.",
    phone: "Yes. Every site is built for phones first, since that's where most customers will see it.",
    content: "You don't have to write anything. Tanner starts from what's already public about your business, then you tell him what to add or change. Anything you send (text, photos, logos) stays yours.",
    time: "After you send your details, Tanner emails you a private link to your preview, usually within the hour. When you approve it and pay, your site goes live.",
    own: "The preview is for looking, not keeping. Once you approve and pay, your finished site goes live and it's yours to use for your business. Content you send stays yours.",
    cancel: "You can cancel the $30 monthly plan any time by letting Tanner know. For what happens to your site and files after you cancel, ask Tanner directly.",
    domain: "Good question for Tanner. He can explain your web address options (like yourbusiness.com).",
    where: "Tanner is based in Avilla, Indiana, and builds websites for small businesses nearby (Kendallville, Ligonier, Albion, Auburn, Angola, Fort Wayne and Noble County) and anywhere in the U.S.",
    services: "Besides websites, Tanner offers Google Business Profile setup, logo design, Facebook and Instagram setup, online booking setup, extra pages and bigger updates. Those are priced by the job, so ask him for a price.",
    examples: "Here are sample sites for made-up businesses. You can also type your business name and see it on a full website.",
    checkup: "Already have a website? The free checkup scores it in a minute and shows the fixes that matter most. Tanner also rebuilds sites that need work.",
    contact: "You can reach Tanner directly:",
    spanish: "Hay una página en español.",
    refer: "Know a business that needs a website? Send them Tanner's way with the referral page.",
    privacy: "If you send your details, they're emailed to Tanner so he can reply and build your preview. He doesn't sell or share them, and you can ask him to delete them any time.",
    offer: OFFER || "Ask Tanner about current offers.",
    thanks: "You're welcome! Anything else I can help with?",
    bot: "I'm an automated helper on Tanner's website. I can answer the common questions and send your details to him. For anything I can't answer, Tanner replies himself.",
    about: "Tanner Giles is a website designer based in Avilla, Indiana, who builds websites for small businesses. You work with him directly, from the first preview to the day your site goes live, and after.",
    payment: "You only pay once your finished site is ready and you love it. Tanner will go over how to pay then, or you can ask him now.",
    store: "Selling products online needs a closer look at what you sell. That's a question for Tanner, and I can send it to him.",
    app: "Yes. For $500 one time, plus $30 a month to keep it running, your website also becomes an app your customers can keep on their home screen. It opens full screen, loads fast even on a weak signal, and always matches your website, so there's nothing extra to update. App store listings aren't included. Every sample site has a \"Try the app version\" button.",
    unknown: "I'm not sure about that one, but Tanner can answer it. I can send him your question, or you can call or text " + PHONE + "."
  };
  if (OFFER) A.cost += "\n\n" + OFFER;
  var K = [
    ["walk", ["walk me", "walk through", "guide me", "step by step", "explain the process", "show me how"], 3],
    ["start", ["start", "get started", "sign me up", "sign up", "my preview", "free preview", "build mine", "build me", "i want a website", "i need a website", "lets do it", "let's do it", "ready", "interested"], 2],
    ["how", ["how does it work", "how it works", "process", "steps", "how do you", "what happens", "how does this work"], 2],
    ["cost", ["cost", "price", "how much", "$", "expensive", "afford", "fee", "charge", "pay", "budget", "cheap", "500", "pricing"], 2],
    ["monthly", ["monthly", "a month", "per month", "/mo", "30", "hosting", "upkeep", "maintenance"], 2],
    ["risk", ["free", "risk", "owe", "guarantee", "don't like", "dont like", "not like", "refund", "obligation", "catch"], 2],
    ["included", ["include", "what do i get", "features", "come with", "what's in", "whats in", "included"], 2],
    ["google", ["google", "seo", "search", "rank", "find me", "maps", "show up"], 2],
    ["phone", ["mobile", "phone friendly", "phones", "on my phone", "iphone", "android"], 1],
    ["content", ["write", "content", "text", "photos", "pictures", "logo i have", "wording", "copy"], 1],
    ["time", ["how long", "how fast", "when will", "quick", "time", "days", "weeks", "soon"], 2],
    ["own", ["keep", "own", "ownership", "mine", "belong"], 1],
    ["cancel", ["cancel", "stop", "contract", "quit", "commitment"], 2],
    ["domain", ["domain", ".com", "web address", "url", "address for my site", "dot com"], 2],
    ["where", ["where", "local", "located", "based", "near", "area", "indiana", "town", "avilla", "kendallville", "fort wayne"], 1],
    ["services", ["logo", "facebook", "instagram", "social", "booking", "appointments", "business profile", "extra page", "other services", "services"], 1],
    ["examples", ["example", "sample", "demo", "portfolio", "see one", "show me", "look like"], 2],
    ["checkup", ["already have", "existing", "redesign", "my current", "checkup", "audit", "old website", "fix my"], 2],
    ["contact", ["call", "phone number", "text", "email", "talk", "human", "person", "real person", "tanner", "contact"], 1],
    ["spanish", ["spanish", "español", "espanol"], 3],
    ["refer", ["refer", "referral", "friend", "someone else"], 2],
    ["privacy", ["privacy", "data", "sell my", "spam", "personal info"], 2],
    ["offer", ["offer", "discount", "deal", "founding", "coupon", "promo", "sale"], 2],
    ["app", ["app", "mobile app", "iphone app", "android app", "home screen", "install", "download"], 3],
    ["payment", ["how do i pay", "payment method", "pay with", "credit card", "debit", "cash", "venmo", "cash app", "paypal", "invoice", "check"], 3],
    ["store", ["online store", "sell online", "sell my products", "shopify", "ecommerce", "e-commerce", "shopping cart", "checkout"], 3],
    ["bot", ["are you a bot", "are you real", "robot", "are you ai", "chatbot", "who are you", "human or"], 3],
    ["about", ["who is tanner", "about tanner", "about you", "who are you guys", "experience", "your work", "portfolio of real"], 2],
    ["thanks", ["thanks", "thank you", "thx", "appreciate"], 2],
    ["greet", ["hi", "hello", "hey", "yo", "good morning", "good afternoon", "good evening"], 1]
  ];
  function intent(text) {
    var s = " " + text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ") + " ", best = null, bs = 0;
    K.forEach(function (k) {
      var sc = 0; k[1].forEach(function (w) {
        var hit = /^[a-z]+$/.test(w) ? new RegExp("(^|[^a-z])" + w + "(s|es|ing|ed)?([^a-z]|$)").test(s) : s.indexOf(w) >= 0;
        if (hit) sc += k[2] * (w.length > 6 ? 1.5 : 1);
      });
      if (sc > bs) { bs = sc; best = k[0]; }
    });
    return bs >= 1 ? best : null;
  }

  var css = ".axb-l{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;min-height:54px;padding:0 18px 0 14px;border-radius:999px;border:0;background:var(--yellow,#f2b632);color:var(--green,#2b1458);font:800 16px/1 var(--body,system-ui);box-shadow:0 8px 24px rgba(20,8,40,.28);cursor:pointer}" +
    ".axb-l svg{flex:none}@media (max-width:760px){.axb-l{bottom:84px;right:12px;padding:0 14px;min-height:50px}.axb-l span{font-size:14px}}" +
    ".axb-tease{position:fixed;right:16px;bottom:82px;z-index:60;max-width:250px;background:var(--card,#fff);color:var(--ink,#1d1530);border:1px solid var(--line,#e0d8ec);border-radius:16px;padding:12px 34px 12px 14px;font:600 15px/1.4 var(--body,system-ui);box-shadow:0 10px 30px rgba(20,8,40,.18);cursor:pointer}" +
    ".axb-tease button{position:absolute;top:4px;right:4px;width:28px;height:28px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}@media (max-width:760px){.axb-tease{bottom:144px;right:12px}}" +
    ".axb{position:fixed;right:16px;bottom:16px;z-index:70;width:min(390px,calc(100vw - 24px));height:min(600px,calc(100vh - 32px));display:none;flex-direction:column;background:var(--paper,#faf8fc);color:var(--ink,#1d1530);border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(20,8,40,.35);border:1px solid var(--line,#e0d8ec);font:16px/1.5 var(--body,system-ui)}" +
    ".axb.open{display:flex}@media (max-width:760px){.axb{right:12px;left:12px;width:auto;bottom:12px;height:calc(100vh - 24px);height:calc(100dvh - 24px)}}" +
    ".axb-h{display:flex;align-items:center;gap:10px;padding:14px 12px 14px 16px;background:var(--green,#2b1458);color:#fff}.axb-h b{font-family:var(--wide,system-ui);font-size:17px;display:block;line-height:1.2}.axb-h small{opacity:.85;font-size:13px}" +
    ".axb-h .x{margin-left:auto;width:44px;height:44px;border-radius:12px;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:22px;cursor:pointer}" +
    ".axb-dot{width:36px;height:36px;border-radius:50%;background:var(--yellow,#f2b632);display:grid;place-items:center;color:var(--green,#2b1458);font-weight:800;flex:none}" +
    ".axb-m{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}" +
    ".axb-m .b{max-width:88%;padding:10px 14px;border-radius:16px;white-space:pre-line;word-wrap:break-word}.axb-m .bot{background:var(--card,#fff);border:1px solid var(--line,#e0d8ec);border-bottom-left-radius:4px;align-self:flex-start}" +
    ".axb-m .me{background:var(--green,#2b1458);color:#fff;border-bottom-right-radius:4px;align-self:flex-end}.axb-m .b a{color:inherit;font-weight:700}" +
    ".axb-m .lk{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.axb-m .lk a{display:inline-block;padding:7px 12px;border-radius:999px;background:var(--band,#efeaf7);text-decoration:none;font-size:14px}" +
    ".axb-c{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 10px}.axb-c button{min-height:40px;padding:0 14px;border-radius:999px;border:2px solid var(--green,#2b1458);background:var(--card,#fff);color:var(--head,#2b1458);font:700 14px/1 var(--body,system-ui);cursor:pointer}" +
    ".axb-c button.pri{background:var(--yellow,#f2b632);border-color:var(--yellow,#f2b632);color:#2b1458}" +
    ".axb-f{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid var(--line,#e0d8ec);background:var(--card,#fff)}.axb-f input{flex:1;min-width:0;min-height:46px;padding:0 14px;border-radius:12px;border:2px solid var(--line,#e0d8ec);background:var(--paper,#faf8fc);color:var(--ink,#1d1530);font:inherit}" +
    ".axb-f button{min-width:64px;min-height:46px;border-radius:12px;border:0;background:var(--green,#2b1458);color:#fff;font:800 15px/1 var(--body,system-ui);cursor:pointer}" +
    ".axp-btn{background:var(--card,#fff)!important;color:var(--head,#2b1458)!important;border:2px solid var(--green,#2b1458)!important}" +
    ".axp{display:grid;gap:10px;background:var(--paper,#faf8fc);border:2px solid var(--line,#e0d8ec);border-radius:16px;padding:12px}.axp[hidden]{display:none}" +
    ".axp-note{margin:0;font-weight:700;color:var(--ink,#1d1530)}.axp iframe{width:100%;max-width:400px;height:560px;border:0;border-radius:12px;justify-self:center;background:#fff;box-shadow:0 6px 20px rgba(20,8,40,.15)}" +
    ".axp-row{margin:0;font-size:15px}.axp-row a{font-weight:700}" +
    ".axb-m .b{animation:axbIn .22s ease-out}@keyframes axbIn{from{opacity:0;transform:translateY(6px)}}@media (prefers-reduced-motion:reduce){.axb-m .b{animation:none}}" +
    ".axb-h .x+.x{margin-left:6px}" +
    ".axb .typing{opacity:.7;font-style:italic}.axb :focus-visible{outline:3px solid var(--yellow,#f2b632);outline-offset:2px}@media print{.axb,.axb-l,.axb-tease{display:none!important}}";
  var st = el("style", { id: "axb-css" }); st.textContent = css; document.head.appendChild(st);

  var CHAT = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var L = el("button", { "class": "axb-l", type: "button", "aria-haspopup": "dialog", "aria-expanded": "false", "aria-controls": "axb" });
  L.innerHTML = CHAT; L.appendChild(el("span", null, "Questions? Ask me"));
  L.setAttribute("aria-label", "Questions? Ask me. Open the website helper");
  var P = el("div", { "class": "axb", id: "axb", role: "dialog", "aria-modal": "false", "aria-labelledby": "axbT" });
  var H = el("div", { "class": "axb-h" }); var dot = el("span", { "class": "axb-dot", "aria-hidden": "true" }, "T");
  var ht = el("div"); ht.appendChild(el("b", { id: "axbT" }, "Website helper")); ht.appendChild(el("small", null, "Automated answers · Tanner replies to the rest"));
  var X = el("button", { "class": "x", type: "button", "aria-label": "Close the website helper" }, "×");
  H.appendChild(dot); H.appendChild(ht); H.appendChild(X);
  var M = el("div", { "class": "axb-m", role: "log", "aria-live": "polite", "aria-relevant": "additions" });
  var CH = el("div", { "class": "axb-c" });
  var F = el("form", { "class": "axb-f" }); var I = el("input", { type: "text", maxlength: "300", autocomplete: "off", "aria-label": "Type your question", placeholder: "Type a question…" });
  var S = el("button", { type: "submit" }, "Send"); F.appendChild(I); F.appendChild(S);
  P.appendChild(H); P.appendChild(M); P.appendChild(CH); P.appendChild(F);
  document.body.appendChild(L); document.body.appendChild(P);

  var flow = null, lead = {}, lastQ = "", started = false, LOG = [], CHIPS = [], replay = false;
  function save() { try { sessionStorage.setItem("axb-state", JSON.stringify({ log: LOG.slice(-60), chips: CHIPS, flow: flow, lead: lead, lastQ: lastQ, open: P.classList.contains("open") })); } catch (e) {} }
  function scroll() { M.scrollTop = M.scrollHeight; }
  function say(text, links) {
    if (!replay) { LOG.push(["b", text, links || null]); setTimeout(save, 0); }
    var b = el("div", { "class": "b bot" }, text);
    if (links && links.length) { var w = el("div", { "class": "lk" }); links.forEach(function (l) { var a = el("a", { href: l[1] }, l[0]); if (l[2]) { a.target = "_blank"; a.rel = "noopener"; } w.appendChild(a); }); b.appendChild(w); }
    M.appendChild(b); scroll(); return b;
  }
  function me(text) { if (!replay) { LOG.push(["m", text]); setTimeout(save, 0); } M.appendChild(el("div", { "class": "b me" }, text)); scroll(); }
  function chips(list) {
    CHIPS = list || []; if (!replay) setTimeout(save, 0);
    CH.textContent = ""; (list || []).forEach(function (c) {
      var b = el("button", { type: "button", "class": c[2] ? "pri" : "" }, c[0]);
      b.addEventListener("click", function () { me(c[0]); handle(c[1], true); if (!CH.contains(document.activeElement)) I.focus({ preventScroll: true }); }); CH.appendChild(b);
    });
  }
  var MAIN = [["Walk me through it", "walk", 1], ["What does it cost?", "cost"], ["What's included?", "included"], ["See examples", "examples"], ["Start my free preview", "start", 1]];
  var contactLinks = [["Call " + PHONE, "tel:" + TEL], ["Text Tanner", "sms:" + TEL + "?&body=" + encodeURIComponent("Hi Tanner, I have a question about a website for my business.")]].concat(MAIL ? [["Email", "mailto:" + MAIL]] : []);

  function answer(k) {
    var follow = MAIN;
    if (k === "how") { say(A.how); follow = [["Walk me through it", "walk"], ["What does it cost?", "cost"], ["Start my free preview", "start", 1]]; }
    else if (k === "walk") { return walk(0); }
    else if (k === "start") { return startLead(); }
    else if (k === "examples") { say(A.examples, [["See all 8 samples", BASE + "demos/"], ["Barber sample", BASE + "demos/barbers-salons/"], ["Restaurant sample", BASE + "demos/restaurants-cafes/"]]); follow = [["Put my name on one", "start", 1], ["What does it cost?", "cost"]]; }
    else if (k === "checkup") { say(A.checkup, [["Free website checkup", BASE + "checkup/"]]); }
    else if (k === "contact") { say(A.contact, contactLinks); }
    else if (k === "spanish") { say(A.spanish, [["Español", BASE + "es/"]]); }
    else if (k === "refer") { say(A.refer, [["Refer a business", BASE + "refer/"]]); }
    else if (k === "services") { say(A.services, [["All services", BASE + "services/"]]); }
    else if (k === "privacy") { say(A.privacy, [["Privacy policy", BASE + "privacy/"]]); }
    else if (k === "payment" || k === "store") { say(A[k], contactLinks); follow = [["Send Tanner my question", "ask", 1], ["What does it cost?", "cost"], ["Start my free preview", "start"]]; if (k === "store") lastQ = lastQ || "Question about selling products online"; }
    else if (k === "domain" || k === "unknown") { say(k === "domain" ? A.domain : A.unknown, contactLinks); follow = [["Send Tanner my question", "ask", 1], ["How it works", "how"], ["Start my free preview", "start"]]; }
    else if (k === "app") { say(A.app, [["Try a sample app", BASE + "demos/gyms-studios/"]]); follow = [["Start my free preview", "start", 1], ["What does it cost?", "cost"]]; }
    else if (A[k]) { say(A[k]); if (k === "cost" || k === "risk") follow = [["What's the $30 for?", "monthly"], ["Walk me through it", "walk"], ["Start my free preview", "start", 1]]; }
    chips(follow);
  }
  var WALK = [
    ["Step 1 of 4: You tell me about your business: its name, what kind of business it is, your town and how to reach you. It takes about a minute.", "Next: step 2"],
    ["Step 2 of 4: Tanner builds a private preview of your homepage, using what's already public about your business. You get the link by email, usually within the hour.", "Next: step 3"],
    ["Step 3 of 4: You look it over and ask for any changes: wording, colors, photos, services. If it's not for you, you owe nothing.", "Next: step 4"],
    ["Step 4 of 4: When you love it, you pay $500 and your site goes live. $30 a month keeps it online, secure and up to date, with small changes included.", ""]
  ];
  function walk(i) {
    say(WALK[i][0]);
    if (i < WALK.length - 1) chips([[WALK[i][1], "walk" + (i + 1), 1], ["I have a question", "q"]]);
    else { say("That's it. Want to start? I'll ask a few quick questions and send them to Tanner."); chips([["Start my free preview", "start", 1], ["What's included?", "included"], ["See examples", "examples"]]); }
  }
  function startLead() { flow = "business"; lead = {}; say("Great! What's the name of your business?"); chips([]); I.placeholder = "Business name"; I.focus(); }
  function step(v) {
    var t = (v || "").trim();
    if (flow === "business") { if (t.length < 2) return say("What's your business called?"); lead.business = t.slice(0, 80); flow = "type"; say("Nice. What kind of business is " + lead.business + "?"); chips(TYPES.map(function (x) { return [x[0], "type:" + x[0]]; }).concat([["Something else", "type:Something else"]])); I.placeholder = "Or type it"; return; }
    if (flow === "type") { lead.type = t.slice(0, 60); flow = "town"; say("What town is it in?"); chips([["Skip", "skip"]]); I.placeholder = "Town"; return; }
    if (flow === "town") { lead.town = t === "skip" ? "" : t.slice(0, 60); flow = "name"; say("And your name?"); chips([]); I.placeholder = "Your name"; return; }
    if (flow === "name") { if (t.length < 2) return say("What should Tanner call you?"); lead.name = t.slice(0, 80); flow = "email"; say("Thanks, " + lead.name.split(" ")[0] + ". What email should Tanner send your preview to?"); I.type = "email"; I.placeholder = "you@example.com"; return; }
    if (flow === "email") { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return say("That email doesn't look right. Could you check it?"); lead.email = t; flow = "phone"; I.type = "tel"; say("A phone number too? It's optional."); chips([["Skip", "skip"]]); I.placeholder = "Phone (optional)"; return; }
    if (flow === "phone") { lead.phone = t === "skip" ? "" : t.slice(0, 30); flow = "appq"; I.type = "text"; I.placeholder = "Type a question…";
      say("Last one: do you also want your website as a phone app your customers can install? It's $500 one time plus $30 a month, and you can decide later.");
      chips([["Yes, add the app", "app:yes"], ["No thanks", "app:no"]]); return; }
    if (flow === "appq") { lead.app = /^(y|yes|sure|ok)/i.test(t); return confirmLead(); }
    if (flow === "askname") { lead.name = t.slice(0, 80); flow = "askemail"; say("And your email, so he can reply?"); I.type = "email"; I.placeholder = "you@example.com"; return; }
    if (flow === "askemail") { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return say("That email doesn't look right. Could you check it?"); lead.email = t; I.type = "text"; I.placeholder = "Type a question…"; return sendQuestion(); }
  }
  function confirmLead() {
    flow = "confirm";
    say("Here's what I'll send Tanner:\nBusiness: " + lead.business + "\nKind: " + lead.type + (lead.town ? "\nTown: " + lead.town : "") + "\nName: " + lead.name + "\nEmail: " + lead.email + (lead.phone ? "\nPhone: " + lead.phone : "") + "\nMobile app: " + (lead.app ? "yes (+$500, then $30/mo)" : "no") + "\n\nWant a look first? Here's a quick automatic preview with your name on it. Tanner's real one will be built around your business and look a lot better.", [["See my quick preview", sampleUrl(lead.business, slugOf(lead.type) ? lead.type : "shops-boutiques"), 1], ["How your details are used", BASE + "privacy/", 1]]);
    chips([["Send it", "send", 1], ["Start over", "start"], ["Cancel", "cancel"]]);
  }
  function sendLead() {
    flow = null; chips([]); var w = say("Sending…"); w.classList.add("typing");
    post({ _subject: "AXIOM site request", _template: "table", name: lead.name, business: lead.business, email: lead.email, phone: lead.phone || "", type: lead.type, town: lead.town || "",
      heard: "Website assistant", message: "Sent from the website helper", addon_app: lead.app ? "yes" : "", page: location.pathname, ref: ls("ax-ref") || "" })
      .then(function () { w.remove(); count("assistant-lead");
        say("Sent! Tanner will email you a private link to your preview. You only pay if you love it.\n\nWhile you wait, here's a sample with " + lead.business + " on it:", [["Open my sample", sampleUrl(lead.business, lead.type), 1]]);
        chips([["What happens next?", "how"], ["What does it cost?", "cost"]]); })
      .catch(function () { w.remove(); say("That didn't go through. You can call or text Tanner instead:", contactLinks); chips([["Try again", "send", 1]]); flow = "confirm"; });
  }
  function sendQuestion() {
    flow = null; var w = say("Sending…"); w.classList.add("typing");
    post({ _subject: "AXIOM question", _template: "table", name: lead.name || "", email: lead.email, message: lastQ, page: location.pathname, heard: "Website assistant" })
      .then(function () { w.remove(); say("Sent! Tanner will reply by email."); chips(MAIN); count("assistant-question"); })
      .catch(function () { w.remove(); say("That didn't go through. You can reach Tanner here:", contactLinks); chips(MAIN); });
  }
  function handle(v, fromChip) {
    if (v === "send") return sendLead();
    if (v === "cancel") { flow = null; say("No problem. Anything else?"); return chips(MAIN); }
    if (v === "q") { flow = null; say("Sure, type your question below."); chips([]); return I.focus(); }
    if (v === "ask") { if (!lastQ) { say("Type your question below and I'll send it to Tanner."); flow = null; return chips([]); } flow = "askname"; lead = {}; say("I'll send Tanner your question: \"" + lastQ + "\". What's your name?"); chips([]); I.placeholder = "Your name"; return I.focus(); }
    if (v === "skip") return step("skip");
    if (v === "app:yes" || v === "app:no") { lead.app = v === "app:yes"; return confirmLead(); }
    if (/^walk\d$/.test(v)) return walk(+v.slice(4));
    if (v.indexOf("type:") === 0) return step(v.slice(5));
    if (fromChip && A[v] !== undefined || ["walk", "start", "how", "examples", "checkup", "contact"].indexOf(v) >= 0) return answer(v);
    // free text
    if (flow && flow !== "confirm") {
      var k0 = /\?$/.test(v) ? intent(v) : null;
      if (k0 && k0 !== "start" && k0 !== "greet") { answer(k0); return reprompt(); }
      return step(v);
    }
    var k = intent(v); if (!k) { lastQ = v; return answer("unknown"); }
    if (k === "domain" || k === "store" || k === "payment") lastQ = v;
    answer(k);
  }
  function reprompt() {
    var q = { appq: "Do you also want the phone app ($500, then $30 a month)?", business: "What's the name of your business?", type: "What kind of business is it?", town: "What town is it in?", name: "And your name?", email: "What email should Tanner send your preview to?", phone: "A phone number too? It's optional." }[flow];
    if (q) say("Back to your preview: " + q);
    if (flow === "type") chips(TYPES.map(function (x) { return [x[0], "type:" + x[0]]; }).concat([["Something else", "type:Something else"]]));
    if (flow === "town" || flow === "phone") chips([["Skip", "skip"]]);
    if (flow === "appq") chips([["Yes, add the app", "app:yes"], ["No thanks", "app:no"]]);
  }
  F.addEventListener("submit", function (e) { e.preventDefault(); var v = I.value.trim(); if (!v) return; I.value = ""; me(v); handle(v, false); });

  var tease;
  function open() {
    if (tease) { tease.remove(); tease = null; }
    P.classList.add("open"); L.style.display = "none"; L.setAttribute("aria-expanded", "true");
    if (!started) {
      started = true; var st0 = null; try { st0 = JSON.parse(sessionStorage.getItem("axb-state") || "null"); } catch (e) {}
      if (st0 && st0.log && st0.log.length) {
        replay = true; st0.log.forEach(function (x) { if (x[0] === "m") me(x[1]); else say(x[1], x[2]); }); LOG = st0.log; flow = st0.flow; lead = st0.lead || {}; lastQ = st0.lastQ || "";
        chips(st0.chips && st0.chips.length ? st0.chips : MAIN); replay = false;
      } else { say(A.greet); chips(MAIN); }
      count("assistant-open");
    }
    save();
    setTimeout(function () { I.focus(); }, 50);
  }
  function close() { P.classList.remove("open"); L.style.display = ""; L.setAttribute("aria-expanded", "false"); save(); L.focus(); }
  L.addEventListener("click", open); X.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && P.classList.contains("open")) close(); });
  var links = document.querySelector("nav.top .links");
  if (links && !links.querySelector(".axb-nav")) { var na = el("a", { href: "#helper", "class": "axb-nav" }, "Ask a question"); links.insertBefore(na, links.lastElementChild); }
  document.querySelectorAll('a[href$="#helper"]').forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); open(); }); });
  if (location.hash === "#helper") open();
  else { try { var s0 = JSON.parse(sessionStorage.getItem("axb-state") || "null"); if (s0 && s0.open) open(); } catch (e) {} }
  var reset = el("button", { type: "button", "class": "x", "aria-label": "Start a new chat", title: "Start over" }, "↺"); H.insertBefore(reset, X);
  reset.addEventListener("click", function () { M.textContent = ""; LOG = []; flow = null; lead = {}; lastQ = ""; try { sessionStorage.removeItem("axb-state"); } catch (e) {} say(A.greet); chips(MAIN); I.focus(); });

  // one gentle nudge per visit, never over the exit popup
  if (!ss("axb-tease") && !/\/(flyer|card|thanks)\//.test(location.pathname)) setTimeout(function () {
    var ex = document.getElementById("exit"); if (P.classList.contains("open") || (ex && ex.style.display === "grid")) return;
    ss("axb-tease", "1"); tease = el("div", { "class": "axb-tease", role: "status" }, "Want a quick walk-through of how it works?");
    var cx = el("button", { type: "button", "aria-label": "Dismiss" }, "×"); tease.appendChild(cx);
    cx.addEventListener("click", function (e) { e.stopPropagation(); tease.remove(); tease = null; });
    tease.addEventListener("click", function () { open(); handle("walk", true); });
    document.body.appendChild(tease);
  }, 15000);
})();
