const page = document.getElementById("adminPage");
const STATUS = ["Menunggu Pembayaran","Dibayar","Diproses","Dikirim","Selesai","Dibatalkan"];
const getOrders = () => loadStore("nauval_orders", []);

function render(){
    const orders = getOrders();
    const paid = orders.filter(o => (o.status === "Selesai" || (["Dibayar","Diproses","Dikirim"].includes(o.status) && !o.pay.includes("COD"))));
    const rated = orders.filter(o => o.rating);
    const stat = (label, value) => `<div class="summary-row"><span>${label}</span><b>${value}</b></div>`;
    page.innerHTML = `<h1 class="cart-title">Admin Toko</h1><p><button class="link-danger" onclick="logout()">Keluar</button></p>
    <section class="order">
        ${stat("Penjualan (dibayar, dikirim, selesai)", rupiah(paid.reduce((s,o) => s + o.total, 0)))}
        ${stat("Jumlah pesanan", orders.length)}
        ${stat("Stok menipis (5 atau kurang)", products.filter(p => p.stock <= 5).length)}
        ${stat("Rata-rata penilaian", rated.length ? (rated.reduce((s,o) => s + o.rating, 0) / rated.length).toFixed(1) + " ★" : "Belum ada")}
    </section>
    <p><a class="link-danger" href="akun.html">Kelola akun saya</a></p>
    <h2 class="section-h">Akun Pelanggan</h2>
    <section class="order">${getUsers().filter(u => u.role !== "admin").map(u => `<div class="sum-item"><span><b>${esc(u.name)}</b><br>${esc(u.email)} · ${orders.filter(o => o.user === u.email).length} pesanan</span>
        <button class="link-danger" data-email="${esc(u.email)}" onclick="removeCustomer(this.dataset.email)">Hapus akun</button></div>`).join("") || "Belum ada pelanggan."}</section>
    <h2 class="section-h">Daftar Penjualan</h2>
    <section class="order"><div class="order-actions">
        <select aria-label="Saring status" onchange="filter=this.value;render()">${["Semua",...STATUS].map(s => `<option ${s === filter ? "selected" : ""}>${s}</option>`).join("")}</select>
        <button class="main" onclick="exportCSV()">Unduh CSV (Excel)</button></div>
    <div class="tbl"><table><tr><th>Pesanan</th><th>Pelanggan &amp; alamat</th><th>Barang</th><th>Total</th><th>Status &amp; resi</th></tr>
    ${orders.filter(o => filter === "Semua" || o.status === filter).map(o => `<tr>
        <td><b>${esc(o.id)}</b><br>${new Date(o.date).toLocaleDateString("id-ID")}<br>${esc(o.pay)}</td>
        <td>${esc(o.addr.name)} (${esc(o.addr.phone)})<br>${esc(o.addr.address)}, ${esc(o.addr.city)} ${esc(o.addr.zip)}<br><a target="_blank" rel="noopener" href="${mapLink(o.addr)}">📍 Buka peta</a></td>
        <td>${o.items.map(x => esc(x.name) + " × " + x.quantity).join("<br>")}</td>
        <td><b>${rupiah(o.total)}</b><br>Ongkir ${rupiah(o.shipping || 0)}<br>${esc(o.ship)}</td>
        <td><select aria-label="Status" ${o.status === "Dibatalkan" ? "disabled" : ""} onchange="setStatus('${esc(o.id)}', this.value)">${STATUS.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select>
        <input aria-label="Kurir dan nomor resi" placeholder="Kurir + no. resi" value="${esc(o.resi || "")}" onchange="setResi('${esc(o.id)}', this.value)">${o.retur ? `<b>Retur: ${esc(o.retur.status)}</b><br>${esc(o.retur.reason)}${o.retur.status === "Diajukan" ? `<br><button onclick="setReturn('${esc(o.id)}','Disetujui')">Setujui</button> <button onclick="setReturn('${esc(o.id)}','Ditolak')">Tolak</button>` : ""}` : ""}</td></tr>`).join("") || `<tr><td colspan="5">Belum ada pesanan.</td></tr>`}
    </table></div></section>
    <h2 class="section-h">Produk Terlaris (dari pesanan)</h2>
    <section class="order">${best(paid).map(([n,q]) => stat(esc(n), q + " terjual")).join("") || "Belum ada penjualan."}</section>
    <h2 class="section-h">Tambah Produk</h2>
    <section class="order"><div class="order-actions">
        <input id="nName" placeholder="Nama produk">
        <select id="nCat">${categories.slice(1).map(c => `<option>${c}</option>`).join("")}</select>
        <input id="nPrice" type="number" min="1" placeholder="Harga">
        <input id="nStock" type="number" min="0" placeholder="Stok">
        <input id="nIcon" maxlength="4" placeholder="Emoji (📦)">
        <input id="nDesc" placeholder="Deskripsi">
        <button class="main" onclick="addProduct()">Tambah</button>
    </div></section>
    <h2 class="section-h">Harga &amp; Stok${PROMO.active ? " (harga normal, sebelum promo)" : ""}</h2>
    <section class="order">
        ${products.map(p => {
            const base = loadShop().edit[p.id]?.price ?? (PROMO.active ? Math.round(p.price / (1 - PROMO.extraDiscount / 100) / 100) * 100 : p.price);
            return `<div class="sum-item"><i>${p.image}</i><span>${p.name}</span>
            <input type="number" min="1" style="width:110px" aria-label="Harga ${p.name}" value="${base}" onchange="edit(${p.id},'price',this.value)">
            <input type="number" min="0" style="width:70px" aria-label="Stok ${p.name}" value="${p.stock}" onchange="edit(${p.id},'stock',this.value)">
            <button class="link-danger" onclick="removeProduct(${p.id})">Hapus</button></div>`;
        }).join("")}
    </section>`;
}
function setStatus(id, status){
    const orders = getOrders(), o = orders.find(x => x.id === id);
    if(!o) return;
    if(status === "Dibatalkan") adjustStock(o.items, 1);
    o.status = status;
    o.history = {...o.history, [status]:Date.now()};
    saveStore("nauval_orders", orders);
    render();
}
function edit(id, key, value){
    const n = Math.floor(Number(value));
    if(value === "" || n < (key === "price" ? 1 : 0)){ render(); return; }
    const s = loadShop();
    s.edit[id] = {...s.edit[id], [key]:n};
    saveShop(s);
    location.reload();
}
function addProduct(){
    const val = id => document.getElementById(id).value.trim();
    const name = val("nName").replace(/[<>"'&]/g, ""), price = Math.floor(val("nPrice")), stock = Math.floor(val("nStock"));
    if(!name || price < 1 || val("nStock") === "" || stock < 0){ alert("Lengkapi nama, harga, dan stok."); return; }
    const s = loadShop();
    s.added.push({id:Date.now(), desc:val("nDesc").replace(/[<>"'&]/g, ""), name, category:val("nCat"), price, oldPrice:price, rating:0, sold:0, image:val("nIcon").replace(/[<>"'&]/g, "") || "📦", stock});
    saveShop(s);
    location.reload();
}
let filter = "Semua";
function mapLink(x){ return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(x.gps || [x.address, x.city, x.zip].join(", ")); }
function best(list){
    const n = {};
    list.forEach(o => o.items.forEach(i => n[i.name] = (n[i.name] || 0) + i.quantity));
    return Object.entries(n).sort((x,y) => y[1] - x[1]).slice(0, 5);
}
function setResi(id, value){
    const orders = getOrders(), o = orders.find(x => x.id === id);
    if(o){ o.resi = value.trim(); saveStore("nauval_orders", orders); }
}
function removeProduct(id){
    if(!confirm("Hapus produk ini dari toko?")) return;
    const s = loadShop(); s.removed.push(id); saveShop(s); location.reload();
}
function removeCustomer(email){
    if(!confirm("Hapus akun " + email + " secara permanen?")) return;
    const error = deleteAccount(email);
    if(error) alert(error);
    render();
}
function setReturn(id, status){
    const orders = getOrders(), o = orders.find(x => x.id === id);
    if(o?.retur){ o.retur.status = status; saveStore("nauval_orders", orders); render(); }
}
function exportCSV(){
    const q = v => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
    const rows = [["No","Tanggal","Nama","Kota","Barang","Total","Bayar","Status","Resi"], ...getOrders().map(o =>
        [o.id, new Date(o.date).toLocaleDateString("id-ID"), o.addr.name, o.addr.city, o.items.map(i => i.name + " x" + i.quantity).join(", "), o.total, o.pay, o.status, o.resi || ""])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(q).join(",")).join("\n")], {type:"text/csv"}));
    link.download = "penjualan-nauval.csv"; link.click();
}
render();
