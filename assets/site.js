// insat download site. No cookies, no tracking, no external requests (only /releases.json from this site).
(function () {
  "use strict";
  var page = document.body.getAttribute("data-page");
  var REL = "https://github.com/insat-mobile/insat-mobile.github.io/releases"; // .../releases
  function apkUrl(v) { return REL + "/download/v" + encodeURIComponent(v) + "/insat-" + encodeURIComponent(v) + ".apk"; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function pickLang() {
    var saved = store("insat-lang");
    if (saved === "ar" || saved === "tr" || saved === "en") return saved;
    var list = navigator.languages || [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i]).toLowerCase().slice(0, 2);
      if (l === "ar" || l === "tr" || l === "en") return l;
    }
    return "en";
  }
  function releases() {
    return fetch((page === "root" ? "" : page === "notfound" ? "/" : "../") + "releases.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : { releases: [] }; })
      .then(function (j) { return (j && j.releases) || []; })
      .catch(function () { return []; });
  }

  if (page === "root") { location.replace(pickLang() + "/"); return; }
  if (page === "notfound") { location.replace("/" + pickLang() + "/"); return; }
  if (page === "download") {
    // the newest release named in releases.json, so the file always matches the size and SHA-256 shown on the page
    releases().then(function (rs) { location.replace(rs.length ? apkUrl(rs[0].versionName) : "../" + pickLang() + "/"); });
    return;
  }

  // remember an explicit language choice (only when the visitor taps one)
  var langs = document.querySelectorAll(".langs a[data-lang]");
  for (var i = 0; i < langs.length; i++) {
    langs[i].addEventListener("click", function () { store("insat-lang", this.getAttribute("data-lang")); });
  }

  if (page !== "home") return;
  var lang = document.body.getAttribute("data-lang");
  var box = document.getElementById("dl");
  var L = JSON.parse(box.getAttribute("data-labels"));
  var btn = document.getElementById("dl-btn");
  var facts = document.getElementById("dl-facts");
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmtDate(d) {
    try { return new Date(d + "T12:00:00Z").toLocaleDateString(lang === "ar" ? "ar-u-nu-latn" : lang, { year: "numeric", month: "long", day: "numeric" }); }
    catch (e) { return d; }
  }
  releases().then(function (rs) {
    facts.textContent = "";
    if (!rs.length) {
      btn.textContent = L.soon; btn.setAttribute("aria-disabled", "true"); btn.removeAttribute("href");
      facts.textContent = L.soon_note;
      return;
    }
    var r = rs[0];
    btn.href = apkUrl(r.versionName);
    function ltr(t) { var b = el("bdi", null, t); b.dir = "ltr"; return b; }
    var parts = [[L.version, r.versionName], [L.size, (r.size / 1e6).toFixed(1) + " " + L.mb], [L.date, fmtDate(r.date)]];
    parts.forEach(function (p, k) {
      if (k) facts.appendChild(el("span", "sep", "·"));
      var f = el("span", "f", p[0] + " "); f.appendChild(k === 0 ? ltr(p[1]) : document.createTextNode(p[1])); facts.appendChild(f);
    });
    var sha = document.getElementById("sha-box");
    var lab = L.sha_label.split("{v}"); var lp = el("p", null, lab[0]); lp.appendChild(ltr(r.versionName)); lp.appendChild(document.createTextNode(lab[1] || "")); sha.appendChild(lp);
    var h = el("p", "hash", r.sha256); h.dir = "ltr"; sha.appendChild(h);
    var ch = document.getElementById("changes"); ch.textContent = "";
    rs.forEach(function (x) {
      var d = el("div", "release");
      var t = el("h3"); t.appendChild(ltr(x.versionName)); t.appendChild(el("span", "when", fmtDate(x.date))); d.appendChild(t);
      var n = (x.notes && (x.notes[lang] || x.notes.en)) || "";
      if (n) d.appendChild(el("p", null, n));
      ch.appendChild(d);
    });
  });
})();
