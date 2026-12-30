const ordersPage = document.getElementById("ordersPage");
let orders = loadStore("nauval_orders", []);
const cls = s => s === "Dibatalkan" ? "b-cancel" : s === "Menunggu Pembayaran" ? "b-wait" : "b-ok";

function renderOrders(){
    const mine = orders.filter(o => o.user && o.user === currentUser()?.email);
    if(mine.length === 0){
        ordersPage.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">📦</div><h1>Belum ada pesanan</h1><p>Pesanan Anda akan muncul di sini.</p><a href="index.html">Mulai Belanja</a></div>`;
        return;
    }
    ordersPage.innerHTML = `<h1 class="cart-title">Pesanan Saya</h1>` + mine.map(o => `
    <article class="order">
        <div class="order-head"><div><b>${esc(o.id)}</b><small>${new Date(o.date).toLocaleString("id-ID", {dateStyle:"medium", timeStyle:"short"})}</small></div>
            <span class="badge ${cls(o.status)}">${esc(o.status)}</span></div>
        ${o.items.map(i => `<div class="sum-item"><i>${(products.find(p => p.id === i.id) || {}).image || "📦"}</i><span>${esc(i.name)} × ${i.quantity}</span><b>${rupiah(i.price * i.quantity)}</b></div>`).join("")}
        <div class="summary-row total"><span>Total</span><span>${rupiah(o.total)}</span></div>
        <p class="safe">${esc(o.pay)} · Kirim ${esc(o.ship)}<br>${esc(o.addr.name)} (${esc(o.addr.phone)}), ${esc(o.addr.address)}, ${esc(o.addr.city)} ${esc(o.addr.zip)}</p>
        ${track(o)}
        <p class="safe"><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.addr.gps || [o.addr.address,o.addr.city,o.addr.zip].join(", "))}">📍 Lihat alamat tujuan di peta</a></p>
        ${o.va && o.status === "Menunggu Pembayaran" ? `<div class="va">VA ${esc(o.va)}</div>` : ""}
        ${o.rating ? `<p class="safe">Penilaian Anda: ${"★".repeat(o.rating)} ${esc(o.review || "")}</p>` : ""}
        ${o.retur ? `<p class="safe">Retur: <b>${esc(o.retur.status)}</b> · ${esc(o.retur.reason)}</p>` : ""}
        <div class="order-actions">
            ${o.status === "Dikirim" ? `<button class="main" onclick="setStatus('${o.id}','Selesai')">Pesanan Diterima</button>` : ""}
            ${o.status === "Selesai" && !o.rating ? [1,2,3,4,5].map(n => `<button onclick="rate('${o.id}',${n})">${n} ★</button>`).join("") : ""}
            ${o.status === "Menunggu Pembayaran" ? `<button class="main" onclick="setStatus('${o.id}','Dibayar')">Saya Sudah Bayar</button>` : ""}
            ${o.status === "Menunggu Pembayaran" || o.status === "Diproses" ? `<button onclick="if(confirm('Batalkan pesanan ini?'))setStatus('${o.id}','Dibatalkan')">Batalkan</button>` : ""}
            <button onclick="reorder('${o.id}')">Beli Lagi</button>
            <button onclick="invoice('${o.id}')">Cetak Nota</button>
            ${o.status === "Selesai" && !o.retur ? `<button onclick="askReturn('${o.id}')">Ajukan Retur</button>` : ""}
        </div>
    </article>`).join("");
}
function track(o){
    if(o.status === "Dibatalkan") return "";
    const steps = ["Dibuat","Dibayar","Diproses","Dikirim","Selesai"];
    const now = {"Menunggu Pembayaran":0,"Dibayar":1,"Diproses":2,"Dikirim":3,"Selesai":4}[o.status];
    const time = t => t ? " · " + new Date(t).toLocaleString("id-ID", {dateStyle:"short", timeStyle:"short"}) : "";
    const days = {Reguler:5, Express:2, "Same Day":0}[o.ship] ?? 5;
    return `<ul class="track">${steps.map((s,i) => `<li class="${i <= now ? "done" : ""}">${s === "Dibayar" && o.pay.includes("COD") ? "Dikonfirmasi" : s}${time(i ? o.history?.[s] : o.date)}</li>`).join("")}</ul>
    <p class="safe">Resi: <b>${esc(o.resi || "belum tersedia")}</b> · Perkiraan tiba paling lambat ${new Date(o.date + days * 864e5).toLocaleDateString("id-ID", {dateStyle:"medium"})}</p>`;
}
function setStatus(id, st){
    orders = loadStore("nauval_orders", []);
    const o = orders.find(x => x.id === id);
    const from = {Dibayar:["Menunggu Pembayaran"], Selesai:["Dikirim"], Dibatalkan:["Menunggu Pembayaran","Diproses"]};
    if(o && !from[st]?.includes(o.status)) return renderOrders();
    if(o){ if(st === "Dibatalkan" && o.status !== st) adjustStock(o.items, 1); o.status = st; o.history = {...o.history, [st]:Date.now()}; saveStore("nauval_orders", orders); renderOrders(); }
}
function rate(id, n){
    orders = loadStore("nauval_orders", []);
    const o = orders.find(x => x.id === id);
    if(o){ o.rating = n; o.review = (prompt("Tulis ulasan singkat (boleh kosong):") || "").slice(0, 200); saveStore("nauval_orders", orders); renderOrders(); }
}
function askReturn(id){
    const reason = (prompt("Alasan retur:") || "").trim().slice(0, 200);
    orders = loadStore("nauval_orders", []);
    const o = orders.find(x => x.id === id);
    if(o && reason){ o.retur = {reason, status:"Diajukan"}; saveStore("nauval_orders", orders); renderOrders(); }
}
function invoice(id){
    const o = orders.find(x => x.id === id), w = window.open("", "_blank");
    if(!o || !w) return alert("Izinkan pop-up untuk mencetak nota.");
    w.document.write(`<meta charset="utf-8"><title>Nota ${esc(o.id)}</title><body style="font-family:sans-serif;max-width:600px;margin:24px auto">
    <h2>Nota Nauval</h2><p>${esc(o.id)} · ${new Date(o.date).toLocaleDateString("id-ID")} · ${esc(o.status)}<br>${esc(o.addr.name)}, ${esc(o.addr.address)}, ${esc(o.addr.city)}</p>
    <table width="100%">${o.items.map(i => `<tr><td>${esc(i.name)} × ${i.quantity}</td><td align="right">${rupiah(i.price * i.quantity)}</td></tr>`).join("")}
    <tr><td>Ongkir</td><td align="right">${rupiah(o.shipping || 0)}</td></tr><tr><th align="left">Total (setelah diskon)</th><th align="right">${rupiah(o.total)}</th></tr></table><p>${esc(o.pay)}</p>`);
    w.document.close(); w.print();
}
function reorder(id){
    const o = orders.find(x => x.id === id);
    if(!o) return;
    o.items.forEach(i => addToCart(i.id, i.quantity));
    window.location.href = "cart.html";
}
renderOrders();
