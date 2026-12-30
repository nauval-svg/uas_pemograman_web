const page = document.getElementById("checkoutPage");
const $ = id => document.getElementById(id);
const SHIP = [
    {id:"reg", name:"Reguler", eta:"3-5 hari kerja", cost:SHIPPING_COST, canFree:true},
    {id:"exp", name:"Express", eta:"1-2 hari kerja", cost:35000},
    {id:"same", name:"Same Day", eta:"Tiba hari ini", cost:50000}];
const PAY = [
    {id:"card", name:"Kartu Kredit / Debit", icon:"💳", note:"Visa, Mastercard, JCB, Amex"},
    {id:"bank", name:"Transfer Bank (Virtual Account)", icon:"🏦", note:"BCA, Mandiri, BNI, BRI"},
    {id:"wallet", name:"E-Wallet", icon:"📱", note:"GoPay, OVO, DANA, ShopeePay"},
    {id:"cod", name:"Bayar di Tempat (COD)", icon:"💵", note:"Biaya layanan Rp5.000"}];
const SUBS = {bank:["BCA","Mandiri","BNI","BRI"], wallet:["GoPay","OVO","DANA","ShopeePay"]};
const items = cart.map(i => ({...products.find(p => p.id === i.id), quantity:i.quantity}));
const SUB = items.reduce((s,i) => s + i.price * i.quantity, 0);
const addr = loadStore("nauval_addr", {});
let voucherOn = loadStore("nauval_voucher", false) === true, shipId = "reg", payId = "card", sub = "", busy = false;

function totals(){
    const o = SHIP.find(s => s.id === shipId);
    const voucher = voucherOn ? Math.round(SUB * 0.1) : 0;
    const shipping = o.canFree && SUB >= FREE_SHIPPING ? 0 : o.cost;
    const fee = payId === "cod" ? 5000 : 0;
    return {voucher, shipping, fee, total: SUB - voucher + shipping + fee};
}
function luhn(n){
    let s = 0, d = false;
    for(let i = n.length - 1; i >= 0; i--){ let x = +n[i]; if(d){ x *= 2; if(x > 9) x -= 9; } s += x; d = !d; }
    return n.length >= 13 && s % 10 === 0;
}
function brandOf(n){
    if(/^4/.test(n)) return "Visa";
    if(/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
    if(/^3[47]/.test(n)) return "Amex";
    if(/^35/.test(n)) return "JCB";
    return "";
}
const field = (id, label, val, cls = "", extra = "") =>
    `<div class="field ${cls}"><label for="${id}">${label}</label><input id="${id}" value="${esc(val || "")}" ${extra}><small class="err" id="e_${id}"></small></div>`;

function render(){
    if(cart.length === 0){
        page.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">🛒</div><h1>Keranjang kosong</h1><p>Tambahkan produk dulu sebelum checkout.</p><a href="index.html">Mulai Belanja</a></div>`;
        return;
    }
    page.innerHTML = `<h1 class="cart-title">Checkout</h1><div class="cart-layout"><div class="co-main">
    <section class="co-card"><h2>Alamat Pengiriman</h2><div class="co-grid">
        ${field("fName","Nama penerima",addr.name,"","autocomplete='name'")}
        ${field("fPhone","No. HP",addr.phone,"","type='tel' inputmode='tel' placeholder='08xxxxxxxxxx' autocomplete='tel'")}
        <div class="field full"><label for="fAddr">Alamat lengkap</label><textarea id="fAddr" rows="3" autocomplete="street-address">${esc(addr.address || "")}</textarea><small class="err" id="e_fAddr"></small></div>
        ${field("fCity","Kota / Kecamatan",addr.city,"","autocomplete='address-level2'")}
        ${field("fZip","Kode pos",addr.zip,"","inputmode='numeric' maxlength='5' autocomplete='postal-code'")}
        <div class="field full"><div class="order-actions"><button type="button" onclick="showMap()">🗺️ Lihat di peta</button><button type="button" onclick="useGPS()">📍 Pakai lokasi saya</button></div><small id="gpsInfo"></small><iframe id="map" class="map" title="Peta alamat" hidden></iframe></div>
        <div class="field full"><label for="fNote">Catatan untuk kurir (opsional)</label><input id="fNote" maxlength="120"></div>
    </div></section>
    <section class="co-card"><h2>Pengiriman</h2><div id="shipList"></div><p class="safe">Pesanan dikemas maksimal 1×24 jam. Gratis ongkir Reguler mulai ${rupiah(FREE_SHIPPING)}. Status dan nomor resi bisa dilacak di halaman Pesanan.</p></section>
    <section class="co-card"><h2>Metode Pembayaran</h2><div id="payList"></div><div id="payPanel"></div></section>
    </div>
    <aside class="cart-summary"><h2>Pesanan Anda</h2><div id="sum"></div>
        <button class="checkout-btn" id="payBtn" onclick="placeOrder()"></button>
        <p class="safe">🔒 Mode simulasi: tidak ada pembayaran sungguhan. Nomor kartu tidak disimpan, hanya 4 digit terakhir.</p>
    </aside></div>`;
    renderShip(); renderPay(); updateSummary();
}
let gps = "";
function showMap(q){
    q = q || gps || [$("fAddr").value, $("fCity").value, $("fZip").value].filter(Boolean).join(", ");
    if(!q){ $("gpsInfo").textContent = "Isi alamat dulu."; return; }
    $("map").src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent(q);
    $("map").hidden = false;
}
function useGPS(){
    const fail = () => $("gpsInfo").textContent = "Lokasi tidak bisa diambil. Izinkan akses lokasi atau isi alamat manual.";
    if(!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(p => {
        gps = p.coords.latitude.toFixed(6) + "," + p.coords.longitude.toFixed(6);
        $("gpsInfo").textContent = "Titik lokasi tersimpan: " + gps; showMap(gps);
    }, fail);
}
const idr = n => n ? rupiah(n) : "Gratis";
function renderShip(){
    $("shipList").innerHTML = SHIP.map(o => {
        const c = o.canFree && SUB >= FREE_SHIPPING ? 0 : o.cost;
        return `<label class="opt ${o.id === shipId ? "on" : ""}"><input type="radio" name="ship" ${o.id === shipId ? "checked" : ""} onchange="shipId='${o.id}';renderShip();updateSummary()">
        <span><b>${o.name}</b><small>${o.eta}</small></span><b>${idr(c)}</b></label>`;
    }).join("");
}
function renderPay(){
    $("payList").innerHTML = PAY.map(p =>
        `<label class="opt ${p.id === payId ? "on" : ""}"><input type="radio" name="pay" ${p.id === payId ? "checked" : ""} onchange="setPay('${p.id}')">
        <span><b>${p.icon} ${p.name}</b><small>${p.note}</small></span></label>`).join("");
    let h = "";
    if(payId === "card") h = `<div class="ccard"><div class="cb" id="pvBrand"></div><div class="cn" id="pvNum">•••• •••• •••• ••••</div>
        <div class="cr"><span id="pvName">Nama di kartu</span><span id="pvExp">MM/YY</span></div></div>
        <div class="co-grid">
        ${field("cNum","Nomor kartu","","full","inputmode='numeric' autocomplete='cc-number' maxlength='23' placeholder='1234 5678 9012 3456' oninput='cardInput()'")}
        ${field("cName","Nama di kartu","","full","autocomplete='cc-name' oninput='cardInput()'")}
        ${field("cExp","Berlaku hingga","","","inputmode='numeric' autocomplete='cc-exp' maxlength='5' placeholder='MM/YY' oninput='cardInput()'")}
        ${field("cCvv","CVV","","","inputmode='numeric' autocomplete='cc-csc' maxlength='4' placeholder='123' type='password'")}
        </div>`;
    else if(payId === "cod") h = `<p class="safe">Bayar tunai ke kurir saat pesanan tiba. Siapkan uang pas.</p>`;
    else{
        sub = SUBS[payId].includes(sub) ? sub : SUBS[payId][0];
        h = `<select id="subSel" aria-label="Pilih" onchange="sub=this.value">${SUBS[payId].map(s => `<option ${s === sub ? "selected" : ""}>${s}</option>`).join("")}</select>
        <p class="safe">${payId === "bank" ? "Nomor Virtual Account muncul setelah pesanan dibuat. Bayar dalam 24 jam." : "Anda akan diminta menyelesaikan pembayaran di aplikasi dalam 1 jam."}</p>`;
    }
    $("payPanel").innerHTML = h;
}
function setPay(id){ payId = id; renderPay(); updateSummary(); }
function cardInput(){
    const num = $("cNum").value.replace(/\D/g, "").slice(0, 19);
    $("cNum").value = num.replace(/(.{4})/g, "$1 ").trim();
    let e = $("cExp").value.replace(/\D/g, "").slice(0, 4);
    if(e.length > 2) e = e.slice(0, 2) + "/" + e.slice(2);
    $("cExp").value = e;
    $("pvNum").textContent = num.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim();
    $("pvName").textContent = $("cName").value || "Nama di kartu";
    $("pvExp").textContent = e || "MM/YY";
    $("pvBrand").textContent = brandOf(num);
}
function updateSummary(){
    const t = totals();
    $("sum").innerHTML = items.map(i => `<div class="sum-item"><i>${i.image}</i><span>${i.name} × ${i.quantity}</span><b>${rupiah(i.price * i.quantity)}</b></div>`).join("") +
    `<div class="summary-row" style="margin-top:8px"><span>Subtotal</span><span>${rupiah(SUB)}</span></div>
    ${t.voucher ? `<div class="summary-row saving"><span>Voucher ${VOUCHER_CODE}</span><span>- ${rupiah(t.voucher)}</span></div>` : ""}
    <div class="summary-row"><span>Ongkir</span><span>${idr(t.shipping)}</span></div>
    ${t.fee ? `<div class="summary-row"><span>Biaya COD</span><span>${rupiah(t.fee)}</span></div>` : ""}
    <div class="summary-row total"><span>Total</span><span>${rupiah(t.total)}</span></div>
    <p class="safe"><a href="cart.html" style="color:var(--brand);font-weight:600">Ubah isi keranjang</a></p>`;
    $("payBtn").textContent = (payId === "card" ? "Bayar " : "Buat Pesanan ") + rupiah(t.total);
}
function placeOrder(){
    if(busy) return;
    if(items.some(i => i.quantity > loadShop().edit[i.id]?.stock)){ alert("Stok berubah. Periksa keranjang."); location.href = "cart.html"; return; }
    let ok = true;
    document.querySelectorAll(".err").forEach(e => e.textContent = "");
    const bad = (id, m) => { $("e_" + id).textContent = m; ok = false; };
    const v = id => ($(id) ? $(id).value.trim() : "");
    if(v("fName").length < 3) bad("fName", "Isi nama penerima");
    if(!/^(08|\+?628)\d{7,12}$/.test(v("fPhone").replace(/[\s-]/g, ""))) bad("fPhone", "Nomor HP tidak valid");
    if(v("fAddr").length < 10) bad("fAddr", "Alamat terlalu singkat");
    if(v("fCity").length < 3) bad("fCity", "Isi kota atau kecamatan");
    if(!/^\d{5}$/.test(v("fZip"))) bad("fZip", "Kode pos harus 5 digit");
    let payText = "", last4 = "";
    if(payId === "card"){
        const num = v("cNum").replace(/\s/g, ""), m = v("cExp").match(/^(\d\d)\/(\d\d)$/), now = new Date();
        if(!luhn(num)) bad("cNum", "Nomor kartu tidak valid");
        if(v("cName").length < 3) bad("cName", "Isi nama di kartu");
        if(!m || +m[1] < 1 || +m[1] > 12 || +("20" + m[2]) * 12 + +m[1] < now.getFullYear() * 12 + now.getMonth() + 1) bad("cExp", "Kartu kedaluwarsa / tidak valid");
        if(!/^\d{3,4}$/.test(v("cCvv"))) bad("cCvv", "CVV 3-4 digit");
        last4 = num.slice(-4);
        payText = (brandOf(num) || "Kartu") + " •••• " + last4;
    }else if(payId === "cod") payText = "Bayar di Tempat (COD)";
    else payText = (payId === "bank" ? "Transfer " : "") + sub;
    if(!ok){ const f = document.querySelector(".err:not(:empty)"); if(f) f.scrollIntoView({block:"center",behavior:"smooth"}); return; }

    busy = true;
    page.querySelector(".cart-layout").inert = true;
    $("payBtn").textContent = "Memproses pembayaran…";
    setTimeout(() => finish(payText), payId === "card" ? 1400 : 400);
}
function finish(payText){
    const t = totals(), pending = payId === "bank" || payId === "wallet";
    const order = {
        user: currentUser()?.email, id: "NVL-" + Date.now().toString(36).toUpperCase(), date: Date.now(),
        items: items.map(i => ({id:i.id, name:i.name, price:i.price, quantity:i.quantity})),
        ...t, subtotal: SUB, ship: SHIP.find(s => s.id === shipId).name, pay: payText,
        va: payId === "bank" ? "8077" + String(Math.floor(Math.random() * 1e11)).padStart(11, "0") : "",
        status: pending ? "Menunggu Pembayaran" : payId === "card" ? "Dibayar" : "Diproses",
        addr: {name:$("fName").value.trim(), phone:$("fPhone").value.trim(), address:$("fAddr").value.trim(), city:$("fCity").value.trim(), zip:$("fZip").value.trim(), gps},
        note: $("fNote").value.trim()
    };
    saveStore("nauval_addr", {name:order.addr.name, phone:order.addr.phone, address:order.addr.address, city:order.addr.city, zip:order.addr.zip});
    const orders = loadStore("nauval_orders", []); orders.unshift(order); saveStore("nauval_orders", orders);
    adjustStock(order.items, -1);
    clearCart(); saveStore("nauval_voucher", false);
    page.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">${pending ? "⏳" : "✅"}</div>
        <h1>${pending ? "Pesanan dibuat, selesaikan pembayaran" : "Pesanan berhasil dibuat!"}</h1>
        <p>No. pesanan <b>${order.id}</b><br>Total ${rupiah(order.total)} · ${esc(order.pay)}</p>
        ${order.va ? `<p>Virtual Account ${esc(sub)}</p><div class="va">${order.va.replace(/(.{4})/g, "$1 ").trim()}</div><p>Bayar dalam 24 jam. Lihat di halaman Pesanan.</p>` : ""}
        <a href="pesanan.html">Lihat Pesanan Saya</a></div>`;
}
render();
