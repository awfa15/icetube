/* ==========================================================================
   TEFA Ice Tube (versi Bootstrap) - script.js
   Hanya menjual satu varian: Es Kristal Tabung
- Ukuran 1 kg & 3 kg: wajib PO dulu
- Ukuran 5 kg & 10 kg (ready): bisa + Keranjang atau CO Langsung
   ========================================================================== */

/* Ganti nomor WA admin di sini jika perlu (format 628...) */
var WA_NUMBER = "6285178912674";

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
      ["3 kg", 3000, true, "5kg.jpeg.jpeg"],  // <-- isi link/file foto 3 kg di dalam tanda kutip
      ["5 kg", 6000, false, "3kg.jpeg.jpeg"], // <-- isi link/file foto 5 kg di dalam tanda kutip
      ["10 kg", 11000, false, "10kg.jpeg.jpeg"] // <-- isi link/file foto 10 kg di dalam tanda kutip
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

/* Jumlah pesanan per ukuran di kartu katalog: { indeksUkuran: jumlah } */
var qtyState = {};

function getQty(j) {
  var n = qtyState[j];
  return n >= 1 ? n : 1;
}

/* Simpan jumlah (1 - 999), lalu perbarui subtotal. isiInput = true jika kotak angka ikut diganti */
function setQty(j, n, isiInput) {
  n = isNaN(n) ? 1 : Math.max(1, Math.min(999, n));
  qtyState[j] = n;

  var inp = document.querySelector('[data-qin="' + j + '"]');
  if (inp && isiInput) inp.value = n;

  var sub = $("sub-" + j);
  if (sub) sub.textContent = rp(P[0].o[j][1] * n);
}

/* Buka WhatsApp dengan jumlah yang dipilih (jenis: "po" atau "co") */
function kirimWa(jenis, j) {
  var o = P[0].o[j], qty = getQty(j), total = o[1] * qty;
  var aksi = jenis === "po" ? "PO dulu" : "CO langsung";
  var teks = "Halo TEFA Ice Tube, saya mau " + aksi + ":\n" +
    "- " + P[0].n + " " + o[0] + " x" + qty + " = " + rp(total) + "\n" +
    "Total: " + rp(total);
  window.open(waUrl(teks), "_blank", "noopener");
}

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

    var qty = getQty(j);

    var jumlahBox =
      '<div class="qty-box mb-2">' +
      '<span class="small text-mut me-1">Jumlah</span>' +
      '<button type="button" class="btn btn-chip btn-sm rounded-circle" data-step="-1" data-j="' + j + '" aria-label="Kurangi jumlah">\u2212</button>' +
      '<input type="number" inputmode="numeric" min="1" max="999" class="form-control form-control-sm rounded-pill" data-qin="' + j + '" value="' + qty + '" aria-label="Jumlah paket ' + label + '">' +
      '<button type="button" class="btn btn-chip btn-sm rounded-circle" data-step="1" data-j="' + j + '" aria-label="Tambah jumlah">+</button>' +
      '</div>' +
      '<div class="sub-total mb-3">Subtotal: <span class="fw-semibold" id="sub-' + j + '">' + rp(harga * qty) + '</span></div>';

    var tombol = isPO
      ? '<button type="button" class="btn btn-warning w-100 rounded-pill fw-semibold" data-wa="po" data-j="' + j + '">PO via WhatsApp</button>'
      : '<div class="d-flex gap-2 w-100">' +
        '<button type="button" class="btn btn-outline-primary rounded-pill flex-fill" data-j="' + j + '" data-add>+ Keranjang</button>' +
        '<button type="button" class="btn btn-primary rounded-pill flex-fill" data-wa="co" data-j="' + j + '">CO Langsung</button>' +
        '</div>';

    cards.push(
      '<div class="col"><article class="card h-100" data-i="0"><div class="card-body d-flex flex-column">' +
      '<img src="' + gambar + '" alt="' + prod.n + ' ' + label + '" class="rounded-3 mb-3" style="width:100%;aspect-ratio:4/3;object-fit:contain;background:rgba(31,127,156,.08);">' +
      badge +
      '<h3 class="h5">' + prod.n + ' ' + label + '</h3>' +
      '<p class="text-muted small flex-grow-1">' + prod.d + '</p>' +
      infoPO +
      '<div class="buy mt-auto">' +
      '<div class="mb-2"><strong>' + rp(harga) + '</strong> <span class="text-mut small">/ paket</span></div>' +
      jumlahBox +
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

  /* tombol - / + jumlah di kartu katalog */
  var st = e.target.closest("[data-step]");
  if (st) {
    var js = +st.dataset.j;
    setQty(js, getQty(js) + +st.dataset.step, true);
    return;
  }

  /* tombol PO / CO Langsung: kirim ke WhatsApp sesuai jumlah */
  var w = e.target.closest("[data-wa]");
  if (w) {
    bukaCO(+w.dataset.j, w.dataset.wa);
    return;
  }

  var a = e.target.closest("[data-add]");
  if (a) {
    var j = +a.dataset.j;
    if (P[0].o[j][2]) {
      toast("Ukuran " + P[0].o[j][0] + " harus PO dulu");
      return;
    }
    tambah(0, j, getQty(j));
  }
});

/* ketik jumlah langsung di kotak angka */
document.addEventListener("input", function (e) {
  var i = e.target.closest("[data-qin]");
  if (i) setQty(+i.dataset.qin, parseInt(i.value, 10), false);
});

document.addEventListener("change", function (e) {
  var i = e.target.closest("[data-qin]");
  if (i) setQty(+i.dataset.qin, parseInt(i.value, 10), true);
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

function tambah(i, j, q) {
  q = q >= 1 ? q : 1;

  var x = cart.filter(function (c) {
    return c.i === i && c.j === j;
  })[0];

  if (x) x.q += q;
  else cart.push({ i: i, j: j, q: q });

  drawCart();
  toast(P[i].n + " " + P[i].o[j][0] + " x" + q + " masuk keranjang");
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
3b. CO LANGSUNG (jendela mirip keranjang, terpisah dari keranjang utama)
   ========================================================================== */

var coItems = []; /* [{ j: indeksUkuran, q: jumlah }] */
var coMode = "co"; /* "co" atau "po", menentukan judul jendela dan kalimat pembuka pesan */

function bukaCO(j, mode) {
  coMode = mode === "po" ? "po" : "co";
  coItems = [{ j: j, q: getQty(j) }];
  $("coTitle").textContent = coMode === "po" ? "PO" : "CO Langsung";
  drawCO();
  if (window.bootstrap) bootstrap.Modal.getOrCreateInstance($("coModal")).show();
}

function coLink() {
  var t = 0, l = coItems.map(function (c) {
    var o = P[0].o[c.j], sub = o[1] * c.q;
    t += sub;
    return "- " + P[0].n + " " + o[0] + (o[2] ? " (PO)" : "") + " x" + c.q + " = " + rp(sub);
  });

  var m = "Halo TEFA Ice Tube, saya mau " + (coMode === "po" ? "PO dulu" : "CO langsung") + ":\n" + l.join("\n") + "\nTotal: " + rp(t) +
    "\nNama: " + $("co-nm").value + "\nAlamat: " + $("co-ad").value + "\nCatatan: " + $("co-nt").value;

  var a = $("co-send");
  a.href = coItems.length ? waUrl(m) : "#";
  a.setAttribute("aria-disabled", coItems.length ? "false" : "true");
  a.classList.toggle("disabled", !coItems.length);
}

function drawCO() {
  var t = 0;

  $("co-list").innerHTML = coItems.length ? coItems.map(function (c, k) {
    var o = P[0].o[c.j], sub = o[1] * c.q;
    t += sub;
    return '<div class="cart-row d-flex align-items-center flex-wrap gap-3 py-3 border-bottom">' +
      '<div class="nm"><strong>' + P[0].n + ' ' + o[0] + '</strong>' + (o[2] ? ' <span class="badge text-bg-warning">PO</span>' : '') + '<br><span class="text-mut">' + rp(o[1]) + ' per paket</span></div>' +
      '<div class="qty d-flex align-items-center gap-2">' +
      '<button type="button" class="btn btn-chip btn-sm rounded-circle" data-coq="-1" data-cok="' + k + '" aria-label="Kurangi">\u2212</button>' +
      '<span>' + c.q + '</span>' +
      '<button type="button" class="btn btn-chip btn-sm rounded-circle" data-coq="1" data-cok="' + k + '" aria-label="Tambah">+</button></div>' +
      '<strong>' + rp(sub) + '</strong>' +
      '<button type="button" class="btn btn-link rm text-decoration-underline" data-corm="' + k + '">Hapus</button></div>';
  }).join("") : '<p class="lead mb-0">Belum ada produk. Tambahkan ukuran di bawah ini.</p>';

  /* tombol tambah produk lain: semua ukuran yang belum ada di daftar */
  var sisa = [];
  P[0].o.forEach(function (o, j) {
    var ada = coItems.some(function (c) { return c.j === j; });
    if (!ada) sisa.push('<button type="button" class="btn btn-chip btn-sm rounded-pill" data-coadd="' + j + '">+ ' + o[0] + (o[2] ? ' (PO)' : '') + ' \u00b7 ' + rp(o[1]) + '</button>');
  });
  $("co-add").innerHTML = sisa.join("");
  $("co-addbox").hidden = !sisa.length;

  var adaPO = coItems.some(function (c) { return P[0].o[c.j][2]; });
  $("co-ponote").hidden = !adaPO;

  $("co-total").textContent = rp(t);
  coLink();
}

document.addEventListener("click", function (e) {
  var q = e.target.closest("[data-coq]");
  if (q) {
    var k = +q.dataset.cok;
    coItems[k].q += +q.dataset.coq;
    if (coItems[k].q < 1) coItems.splice(k, 1);
    drawCO();
    return;
  }

  var r = e.target.closest("[data-corm]");
  if (r) {
    coItems.splice(+r.dataset.corm, 1);
    drawCO();
    return;
  }

  var ad = e.target.closest("[data-coadd]");
  if (ad) {
    coItems.push({ j: +ad.dataset.coadd, q: 1 });
    drawCO();
  }
});

["co-nm", "co-ad", "co-nt"].forEach(function (id) {
  $(id).addEventListener("input", coLink);
});


/* ==========================================================================
4. MULAI
   ========================================================================== */
draw();
drawCart();
show(location.hash.slice(1) || "home");