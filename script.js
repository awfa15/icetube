/* ==========================================================================
   TEFA Ice Tube (versi Bootstrap) - script.js
   Hanya menjual satu varian: Es Kristal Tabung
- Ukuran 1 kg & 3 kg: wajib PO dulu
- Ukuran 5 kg & 10 kg (ready): bisa + Keranjang atau CO Langsung
   ========================================================================== */

/* Ganti nomor WA admin di sini jika perlu (format 628...) */
var WA_NUMBER = "6281234567890";

/* Gambar default es kristal tabung (dipakai jika slot gambar di bawah masih kosong) */
var IMG_TABUNG = "https://ueeshop.ly200-cdn.com/u_file/UPBF/UPBF525/2512/12/photo/8a643d452b.jpg";


/* ==========================================================================
1. UMUM
   ========================================================================== */

var rp = function (n) {
  return "Rp" + n.toLocaleString("id-ID");
};

var $ = function (id) {
  return document.getElementById(id);
};

var tt;

function toast(m) {
  var t = $("toast");
  t.textContent = m;
  t.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(function () {
    t.classList.remove("on");
  }, 1600);
}

var mq = window.matchMedia("(prefers-color-scheme: dark)");
if (mq.addEventListener) {
  mq.addEventListener("change", function (e) {
    document.documentElement.setAttribute("data-bs-theme", e.matches ? "dark" : "light");
  });
}

function show(id) {
  var S = ["home", "katalog", "pesan", "keranjang", "syarat"];
  if (S.indexOf(id) < 0) id = "home";

  S.forEach(function (s) {
    $(s).hidden = s !== id;
  });

  document.querySelectorAll("nav button[data-go]").forEach(function (b) {
    if (b.dataset.go === id) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });

  var menu = $("menu");
  if (menu && menu.classList.contains("show") && window.bootstrap) {
    bootstrap.Collapse.getOrCreateInstance(menu).hide();
  }

  try {
    history.replaceState(null, "", "#" + id);
  } catch (e) {}

  window.scrollTo(0, 0);
}

document.addEventListener("click", function (e) {
  var g = e.target.closest("[data-go]");
  if (!g) return;

  e.preventDefault();
  show(g.dataset.go);

  if (g.dataset.scroll) {
    var target = $(g.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }
});


/* ==========================================================================
2. KATALOG (HANYA ES KRISTAL TABUNG)
   o: [labelUkuran, harga, harusPO, linkAtauFileGambar]
   ========================================================================== */

var P = [
  {
    n: "Es Kristal Tabung",
    d: "Es kristal tabung higienis dari air tersaring. Khusus ukuran 1 kg dan 3 kg harus PO dulu.",
    o: [
      ["1 kg", 1000, true, "1kg.jpeg.jpeg"],   // <-- isi link/file foto 1 kg di dalam tanda kutip
      ["3 kg", 3000, true, "10kg.jpeg.jpeg"],  // <-- isi link/file foto 3 kg di dalam tanda kutip
      ["5 kg", 6000, false, "3kg.jpeg.jpeg"], // <-- isi link/file foto 5 kg di dalam tanda kutip
      ["10 kg", 11000, false, "5kg.jpeg.jpeg"] // <-- isi link/file foto 10 kg di dalam tanda kutip
    ]
  }
];

/* Filter status pesanan untuk Es Kristal Tabung */
var F = [
  ["semua", "Semua"],
  ["ready", "Ready (CO / Keranjang)"],
  ["po", "Harus PO (1 kg & 3 kg)"]
];

var sel = {}, cur = "semua", qry = "";

function waUrl(text) {
  return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
}

function draw() {
  /* tombol filter */
  $("filters").innerHTML = F.map(function (x) {
    return '<button class="btn btn-sm btn-chip rounded-pill' + (x[0] === cur ? ' active' : '') + '" aria-pressed="' + (x[0] === cur) + '" data-f="' + x[0] + '">' + x[1] + '</button>';
  }).join("");

  /* kartu ukuran Es Kristal Tabung */
  var prod = P[0];
  var cards = [];

  prod.o.forEach(function (opt, j) {
    var label = opt[0];
    var harga = opt[1];
    var isPO = !!opt[2];
    var gambar = opt[3] || IMG_TABUNG;

    if (cur === "ready" && isPO) return;
    if (cur === "po" && !isPO) return;

    var teksCari = (prod.n + " " + label + " " + (isPO ? "po pre order" : "ready co keranjang")).toLowerCase();
    if (qry && teksCari.indexOf(qry) < 0) return;

    var badge = isPO
      ? '<span class="badge text-bg-warning mb-2 align-self-start">Harus PO dulu</span>'
      : '<span class="badge text-bg-success mb-2 align-self-start">Ready Stock</span>';

    var infoPO = isPO
      ? '<small class="text-warning d-block mb-2">*Ukuran ' + label + ' harus PO dulu via admin.</small>'
      : '<small class="text-muted d-block mb-2">Bisa masuk keranjang atau langsung CO.</small>';

    var tombol = isPO
      ? '<a class="btn btn-warning w-100 rounded-pill fw-semibold" target="_blank" rel="noopener" href="' +
        waUrl("Halo TEFA Ice Tube, saya mau PO dulu " + prod.n + " ukuran " + label + " (" + rp(harga) + ").") +
        '">PO via WhatsApp</a>'
      : '<div class="d-flex gap-2 w-100">' +
        '<button class="btn btn-outline-primary rounded-pill flex-fill" data-j="' + j + '" data-add>+ Keranjang</button>' +
        '<a class="btn btn-primary rounded-pill flex-fill" target="_blank" rel="noopener" href="' +
        waUrl("Halo TEFA Ice Tube, saya mau CO langsung " + prod.n + " ukuran " + label + " (" + rp(harga) + ").") +
        '">CO Langsung</a>' +
        '</div>';

    cards.push(
      '<div class="col"><article class="card h-100" data-i="0"><div class="card-body d-flex flex-column">' +
      '<img src="' + gambar + '" alt="' + prod.n + ' ' + label + '" class="rounded-3 mb-3" style="height:165px;width:100%;object-fit:cover;">' +
      badge +
      '<h3 class="h5">' + prod.n + ' ' + label + '</h3>' +
      '<p class="text-muted small flex-grow-1">' + prod.d + '</p>' +
      infoPO +
      '<div class="buy mt-auto">' +
      '<div class="mb-2"><strong>' + rp(harga) + '</strong></div>' +
      tombol +
      '</div>' +
      '</div></article></div>'
    );
  });

  $("grid").innerHTML = cards.join("") || '<div class="col-12"><p class="lead">Tidak ada ukuran yang cocok. Coba kata kunci lain atau pilih Semua.</p></div>';
}

document.addEventListener("click", function (e) {
  var f = e.target.closest("[data-f]");
  if (f) { cur = f.dataset.f; draw(); return; }

  var a = e.target.closest("[data-add]");
  if (a) {
    var j = +a.dataset.j;
    if (P[0].o[j][2]) {
      toast("Ukuran " + P[0].o[j][0] + " harus PO dulu");
      return;
    }
    tambah(0, j);
  }
});

$("q").addEventListener("input", function (e) {
  qry = e.target.value.trim().toLowerCase();
  draw();
});


/* ==========================================================================
3. KERANJANG
   ========================================================================== */

var cart = [];
try {
  cart = JSON.parse(localStorage.getItem("bb-cart") || "[]");
} catch (e) {
  cart = [];
}

/* Bersihkan item lama jika tidak valid atau ternyata statusnya PO */
cart = cart.filter(function (c) {
  return P[c.i] && P[c.i].o[c.j] && !P[c.i].o[c.j][2];
});

function save() {
  try {
    localStorage.setItem("bb-cart", JSON.stringify(cart));
  } catch (e) {}
}

function line(c) {
  var p = P[c.i], o = p.o[c.j];
  return { n: p.n + " " + o[0], u: o[1], s: o[1] * c.q };
}

function link() {
  var t = 0, l = cart.map(function (c) {
    var x = line(c);
    t += x.s;
    return "- " + x.n + " x" + c.q + " = " + rp(x.s);
  });

  var m = "Halo TEFA Ice Tube, saya mau CO pesanan:\n" + l.join("\n") + "\nTotal: " + rp(t) + "\nNama: " + $("nm").value + "\nAlamat: " + $("ad").value + "\nCatatan: " + $("nt").value;

  var a = $("send");
  a.href = cart.length ? waUrl(m) : "#";
  a.setAttribute("aria-disabled", cart.length ? "false" : "true");
}

function drawCart() {
  var t = 0, n = 0;

  $("cl").innerHTML = cart.length ? cart.map(function (c, k) {
    var x = line(c);
    t += x.s;
    n += c.q;
    return '<div class="cart-row d-flex align-items-center flex-wrap gap-3 py-3 border-bottom">' +
      '<div class="nm"><strong>' + x.n + '</strong><br><span class="text-mut">' + rp(x.u) + ' per paket</span></div>' +
      '<div class="qty d-flex align-items-center gap-2">' +
      '<button class="btn btn-chip btn-sm rounded-circle" data-q="-1" data-k="' + k + '" aria-label="Kurangi">−</button>' +
      '<span>' + c.q + '</span>' +
      '<button class="btn btn-chip btn-sm rounded-circle" data-q="1" data-k="' + k + '" aria-label="Tambah">+</button></div>' +
      '<strong>' + rp(x.s) + '</strong>' +
      '<button class="btn btn-link rm text-decoration-underline" data-rm="' + k + '">Hapus</button></div>';
  }).join("") :
    '<p class="lead">Keranjang masih kosong. Pilih ukuran Es Kristal Tabung di katalog untuk mulai.</p><button class="btn btn-primary rounded-pill" data-go="katalog">Buka katalog</button>';

  $("cf").hidden = !cart.length;
  $("ct").textContent = rp(t);
  $("cc").textContent = n;

  link();
  save();
}

function tambah(i, j) {
  var x = cart.filter(function (c) {
    return c.i === i && c.j === j;
  })[0];

  if (x) x.q++;
  else cart.push({ i: i, j: j, q: 1 });

  drawCart();
  toast(P[i].n + " " + P[i].o[j][0] + " masuk keranjang");
}

document.addEventListener("click", function (e) {
  var q = e.target.closest("[data-q]");
  if (q) {
    var k = +q.dataset.k;
    cart[k].q += +q.dataset.q;
    if (cart[k].q < 1) cart.splice(k, 1);
    drawCart();
    return;
  }

  var r = e.target.closest("[data-rm]");
  if (r) {
    cart.splice(+r.dataset.rm, 1);
    drawCart();
  }
});

["nm", "ad", "nt"].forEach(function (id) {
  $(id).addEventListener("input", link);
});


/* ==========================================================================
4. MULAI
   ========================================================================== */
draw();
drawCart();
show(location.hash.slice(1) || "home");