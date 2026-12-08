(function () {
  "use strict";

  var LS_KEY = "nenmua.v1";
  var API = "api.php";
  var DAY = 864e5;
  var LABEL = { BUY: "BUY", WAIT: "WAIT", THINK: "THINK AGAIN" };
  var STATUS = ["pending", "bought", "skipped"];

  var state = { items: [], budget: "" };
  var mode = "local";          // "server" khi api.php chạy được
  var authRequired = false;
  var tab = "pending";
  var armed = null;            // id món đang chờ xác nhận mua sớm

  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return new Intl.NumberFormat("vi-VN").format(n) + " ₫"; };
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- Chuẩn hoá dữ liệu (cũng dùng để đọc bản v1 cũ) ---------- */
  function normalize(d) {
    var out = { items: [], budget: "" };
    if (!d || typeof d !== "object") return out;
    if (d.budget !== "" && d.budget != null && +d.budget >= 0) out.budget = String(d.budget);
    (Array.isArray(d.items) ? d.items : []).forEach(function (it) {
      if (!it || !it.name || !(+it.price >= 0) || !LABEL[it.v]) return;
      out.items.push({
        id: String(it.id || uid()),
        name: String(it.name).slice(0, 120),
        price: +it.price,
        link: String(it.link || ""),
        purpose: String(it.purpose || ""),
        v: it.v,
        t: +it.t || Date.now(),
        status: STATUS.indexOf(it.status) > -1 ? it.status : "pending",
        done: +it.done || 0,
        sim: !!it.sim
      });
    });
    return out;
  }

  /* ---------- Lưu trữ: PHP trước, localStorage dự phòng ---------- */
  function loadLocal() {
    try { var r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r); } catch (e) {}
    return null;
  }

  function load() {
    return fetch(API, { cache: "no-store" })
      .then(function (r) {
        if (r.status === 401) { mode = "server"; authRequired = true; return "auth"; }
        if (!r.ok) throw new Error("no api");
        return r.json().then(function (d) {
          if (!d || !Array.isArray(d.items)) throw new Error("bad data");
          mode = "server"; authRequired = !!d.authRequired; state = normalize(d);
          return "ok";
        });
      })
      .catch(function () { mode = "local"; state = normalize(loadLocal()); return "ok"; });
  }

  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
    if (mode !== "server") return;
    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", state: state })
    }).then(function (r) { if (r.status === 401) showLogin(); }).catch(function () {});
  }

  /* ---------- Luật gợi ý ---------- */
  function judge(price, budget, urg, frq, sim) {
    if (!(price > 0)) return null;
    var nec = urg + frq - (sim ? 25 : 0);
    var ratio = budget > 0 ? price / budget : null;
    var v, why;
    if (ratio !== null && ratio > 1) {
      v = "THINK"; why = "Giá vượt ngân sách còn lại " + fmt(price - budget) + ".";
    } else if (nec >= 65 && (ratio === null || ratio <= 0.7)) {
      v = "BUY"; why = "Cần thiết và dùng thường xuyên" + (ratio !== null ? ", giá chiếm " + Math.round(ratio * 100) + "% ngân sách." : ".");
    } else if (nec >= 65) {
      v = "WAIT"; why = "Món này cần, nhưng giá chiếm " + Math.round(ratio * 100) + "% ngân sách. Chờ khuyến mãi hoặc đợi thêm.";
    } else if (nec >= 40) {
      v = "WAIT"; why = "Mức cần thiết trung bình. Để qua 24 giờ rồi xem còn muốn không.";
    } else {
      v = "THINK"; why = "Ít cấp thiết và ít dùng. Hỏi lại bản thân vì sao muốn mua.";
    }
    if (sim) why += " Bạn đã có món tương tự.";
    return { v: v, why: why };
  }

  function current() {
    return judge(+$("price").value, +$("budget").value, +$("urgency").value, +$("freq").value, $("sim").value === "1");
  }

  /* ---------- Hiển thị ---------- */
  function renderVerdict() {
    var j = current(), box = $("verdict");
    if (!j) {
      box.className = "verdict";
      box.innerHTML = "<b>Chưa có gợi ý</b><p>Nhập giá và ngân sách để xem kết quả.</p>";
      return;
    }
    box.className = "verdict " + j.v;
    box.innerHTML = "<b>" + LABEL[j.v] + "</b><p></p>";
    box.querySelector("p").textContent = j.why;
  }

  function renderStats() {
    var sum = { skipped: 0, bought: 0, pending: 0 };
    state.items.forEach(function (it) { sum[it.status] += it.price; });
    function box(cls, label, val) { return '<div class="stat ' + cls + '"><span>' + label + '</span><b>' + fmt(val) + '</b></div>'; }
    $("stats").innerHTML = box("good", "Đã tránh được", sum.skipped) + box("", "Đã mua", sum.bought) + box("", "Đang chờ", sum.pending);
  }

  function waitLeft(it) { return it.t + DAY - Date.now(); }
  function waitText(it) {
    var ms = waitLeft(it);
    return ms <= 0 ? "Đã qua 24 giờ, hãy quyết định." : "Chờ thêm khoảng " + Math.ceil(ms / 36e5) + " giờ trước khi mua.";
  }

  function renderTabs() {
    var n = { pending: 0, bought: 0, skipped: 0 };
    state.items.forEach(function (it) { n[it.status]++; });
    var names = { pending: "Đang chờ", bought: "Đã mua", skipped: "Đã bỏ qua" };
    Array.prototype.forEach.call($("tabs").children, function (b) {
      var k = b.dataset.tab;
      b.textContent = names[k] + " (" + n[k] + ")";
      b.className = k === tab ? "on" : "";
    });
  }

  function renderList() {
    var box = $("list");
    var rows = state.items.filter(function (it) { return it.status === tab; });
    if (!rows.length) {
      var msg = { pending: "Chưa có món nào đang chờ. Lưu món đầu tiên ở bên trái.", bought: "Chưa mua món nào.", skipped: "Chưa bỏ qua món nào." };
      box.innerHTML = '<p class="empty">' + msg[tab] + '</p>';
      return;
    }
    box.innerHTML = rows.map(function (it) {
      var link = /^https?:\/\//i.test(it.link) ? ' · <a href="' + esc(it.link) + '" target="_blank" rel="noopener">mở link</a>' : "";
      var info = it.status === "pending" && it.v !== "BUY" ? '<div class="meta">' + waitText(it) + '</div>' : "";
      var acts;
      if (it.status === "pending") {
        var locked = it.v !== "BUY" && waitLeft(it) > 0;
        var buyTxt = armed === it.id && locked ? "Chưa đủ giờ chờ, bấm lại để mua" : "Đã mua";
        acts = '<button data-a="buy" data-id="' + it.id + '"' + (armed === it.id ? ' class="warn"' : '') + '>' + buyTxt + '</button>' +
               '<button data-a="skip" data-id="' + it.id + '">Bỏ qua</button>';
      } else {
        acts = '<button data-a="restore" data-id="' + it.id + '">Đưa về danh sách chờ</button>' +
               '<button data-a="del" data-id="' + it.id + '">Xoá hẳn</button>';
      }
      return '<div class="item"><div class="top"><strong>' + esc(it.name) + '</strong><span class="price">' + fmt(it.price) + '</span></div>' +
        '<div class="meta">' + (it.purpose ? esc(it.purpose) + " · " : "") +
        '<span class="tag ' + it.v + '">' + LABEL[it.v] + '</span>' + link + '</div>' + info +
        '<div class="acts">' + acts + '</div></div>';
    }).join("");
  }

  function renderMode() {
    $("mode").textContent = mode === "server" ? "Dữ liệu lưu trên server (api.php)." : "Dữ liệu lưu trên trình duyệt này.";
    $("logout").hidden = !(mode === "server" && authRequired);
  }

  function renderAll() { renderVerdict(); renderStats(); renderTabs(); renderList(); renderMode(); }

  function adjustBudget(delta) {
    if ($("budget").value === "") return;
    $("budget").value = Math.max(0, (+$("budget").value) + delta);
    state.budget = $("budget").value;
  }

  /* ---------- Sự kiện ---------- */
  $("save").addEventListener("click", function () {
    var name = $("name").value.trim(), j = current();
    if (!name) { $("name").focus(); return; }
    if (!j) { $("price").focus(); return; }
    state.items.unshift({
      id: uid(), name: name, price: +$("price").value,
      link: $("link").value.trim(), purpose: $("purpose").value.trim(),
      v: j.v, t: Date.now(), status: "pending", done: 0, sim: $("sim").value === "1"
    });
    save();
    ["name", "price", "link", "purpose"].forEach(function (k) { $(k).value = ""; });
    $("sim").value = "0";
    tab = "pending";
    renderAll();
  });

  $("list").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var id = b.dataset.id, a = b.dataset.a, it = null, idx = -1;
    state.items.forEach(function (x, i) { if (x.id === id) { it = x; idx = i; } });
    if (!it) return;

    if (a === "buy") {
      if (it.v !== "BUY" && waitLeft(it) > 0 && armed !== id) { armed = id; renderList(); return; }
      armed = null; it.status = "bought"; it.done = Date.now(); adjustBudget(-it.price);
    } else if (a === "skip") {
      armed = null; it.status = "skipped"; it.done = Date.now();
    } else if (a === "restore") {
      if (it.status === "bought") adjustBudget(it.price);
      it.status = "pending"; it.done = 0; tab = "pending";
    } else if (a === "del") {
      state.items.splice(idx, 1);
    }
    save(); renderAll();
  });

  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    tab = b.dataset.tab; armed = null; renderTabs(); renderList();
  });

  ["price", "budget", "urgency", "freq", "sim"].forEach(function (k) {
    $(k).addEventListener("input", function () {
      state.budget = $("budget").value; save(); renderVerdict();
    });
  });

  /* Backup */
  $("export").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nen-mua-khong-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $("importbtn").addEventListener("click", function () { $("importfile").click(); });
  $("importfile").addEventListener("change", function () {
    var f = this.files[0], input = this;
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var d = normalize(JSON.parse(rd.result));
        if (!d.items.length && d.budget === "") throw new Error("empty");
        if (confirm("Thay toàn bộ dữ liệu hiện tại bằng " + d.items.length + " món trong file?")) {
          state = d; $("budget").value = state.budget; save(); renderAll();
        }
      } catch (e) { alert("File không hợp lệ."); }
      input.value = "";
    };
    rd.readAsText(f);
  });

  /* Đăng nhập (chỉ khi api.php bật mật khẩu) */
  function showLogin() { $("app").hidden = true; $("login").hidden = false; $("pw").focus(); }
  function post(payload) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  }
  function doLogin() {
    $("loginerr").textContent = "";
    post({ action: "login", password: $("pw").value }).then(function (r) {
      if (r.ok) { $("pw").value = ""; init(); }
      else $("loginerr").textContent = "Sai mật khẩu.";
    }).catch(function () { $("loginerr").textContent = "Không kết nối được máy chủ."; });
  }
  $("loginbtn").addEventListener("click", doLogin);
  $("pw").addEventListener("keydown", function (e) { if (e.key === "Enter") doLogin(); });
  $("logout").addEventListener("click", function () { post({ action: "logout" }).then(function () { location.reload(); }); });

  function init() {
    load().then(function (res) {
      if (res === "auth") { showLogin(); return; }
      $("login").hidden = true; $("app").hidden = false;
      $("budget").value = state.budget || "";
      renderAll();
    });
  }
  init();
  setInterval(function () { if (!$("app").hidden) renderList(); }, 60000); // cập nhật giờ chờ
})();
