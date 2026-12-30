const cartPage = document.getElementById("cartPage");
let voucherOn = loadStore("nauval_voucher", false) === true;
let voucherDraft = voucherOn ? VOUCHER_CODE : "";
let voucherMsg = "";

function getCartItems(){
    return cart
        .map(item => ({...products.find(p => p.id === item.id), quantity:item.quantity}))
        .filter(item => item.id !== undefined);
}

function emptyView(icon, title, text, linkText){
    cartPage.innerHTML = `
    <div class="cart-empty">
        <div class="cart-empty-icon">${icon}</div>
        <h1>${title}</h1>
        <p>${text}</p>
        <a href="index.html">${linkText}</a>
    </div>`;
}

function calcTotals(items){
    const subtotal = items.reduce((s,i) => s + i.price * i.quantity, 0);
    const saving = items.reduce((s,i) => s + (i.oldPrice - i.price) * i.quantity, 0);
    const voucher = voucherOn ? Math.round(subtotal * 0.1) : 0;
    const shipping = subtotal >= FREE_SHIPPING ? 0 : SHIPPING_COST;
    return {subtotal, saving, voucher, shipping, total: subtotal - voucher + shipping};
}

function renderCart(){
    if(cart.length === 0){
        emptyView("🛒","Keranjang masih kosong","Yuk, temukan produk favoritmu.","Mulai Belanja");
        return;
    }

    const items = getCartItems();
    const t = calcTotals(items);
    const progress = Math.min(100, t.subtotal / FREE_SHIPPING * 100);

    cartPage.innerHTML = `
    <h1 class="cart-title">Keranjang Belanja</h1>
    <div class="cart-layout">
        <section class="cart-list">
            <div class="cart-list-head">
                <span>${items.length} produk</span>
                <button class="link-danger" onclick="confirmClear()">Kosongkan Keranjang</button>
            </div>
            ${items.map(item => `
            <article class="cart-item">
                <a href="detail.html?id=${item.id}" class="cart-item-image">${productPic(item)}</a>
                <div class="cart-item-info">
                    <a href="detail.html?id=${item.id}" class="cart-item-name">${item.name}</a>
                    <div class="cart-item-category">${item.category}</div>
                    <div class="cart-item-price">${rupiah(item.price)}
                        <span class="old-price">${rupiah(item.oldPrice)}</span></div>
                </div>
                <div class="qty-control">
                    <button onclick="changeItemQty(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeItemQty(${item.id}, 1)">+</button>
                </div>
                <div class="cart-item-subtotal">
                    ${rupiah(item.price * item.quantity)}
                    <button class="link-danger" onclick="removeItem(${item.id})">Hapus</button>
                </div>
            </article>`).join("")}
        </section>

        <aside class="cart-summary">
            <h2>Ringkasan Belanja</h2>
            ${PROMO.active ? `<div class="promo-tag">Promo 11.11: extra diskon ${PROMO.extraDiscount}% sudah masuk di harga</div>` : ""}
            <div class="ship-note">${t.shipping ? "Belanja " + rupiah(FREE_SHIPPING - t.subtotal) + " lagi untuk gratis ongkir" : "🎉 Selamat, gratis ongkir!"}</div>
            <div class="progress"><i style="width:${progress}%"></i></div>
            <div class="voucher">
                <input id="voucherInput" placeholder="Kode voucher" aria-label="Kode voucher" value="${esc(voucherDraft)}" oninput="voucherDraft=this.value"
                    onkeydown="if(event.key==='Enter')applyVoucher()">
                <button onclick="applyVoucher()">Pakai</button>
            </div>
            ${voucherMsg ? `<div class="voucher-msg ${voucherOn ? "ok" : "bad"}">${voucherMsg}</div>` : ""}
            <div class="summary-row"><span>Subtotal</span><span>${rupiah(t.subtotal)}</span></div>
            <div class="summary-row saving"><span>Hemat dari diskon</span><span>- ${rupiah(t.saving)}</span></div>
            ${t.voucher ? `<div class="summary-row saving"><span>Voucher ${VOUCHER_CODE}</span><span>- ${rupiah(t.voucher)}</span></div>` : ""}
            <div class="summary-row"><span>Ongkir</span><span>${t.shipping ? rupiah(t.shipping) : "Gratis"}</span></div>
            <div class="summary-row total"><span>Total Harga</span><span>${rupiah(t.total)}</span></div>
            <button class="checkout-btn" onclick="checkout()">Checkout</button>
        </aside>
    </div>`;
}

function applyVoucher(){
    const typed = document.getElementById("voucherInput").value.trim();
    voucherOn = typed.toUpperCase() === VOUCHER_CODE;
    voucherDraft = voucherOn ? VOUCHER_CODE : typed;
    voucherMsg = voucherOn ? "Voucher dipakai: diskon 10%"
        : typed ? "Kode voucher tidak valid" : "";
    saveStore("nauval_voucher", voucherOn);
    renderCart();
}

function changeItemQty(id, delta){ changeCartQty(id, delta); renderCart(); }
function removeItem(id){ removeFromCart(id); renderCart(); }

function confirmClear(){
    if(confirm("Kosongkan semua isi keranjang?")){
        clearCart();
        voucherOn = false; voucherDraft = ""; voucherMsg = "";
        saveStore("nauval_voucher", false);
        renderCart();
    }
}

function checkout(){ window.location.href = "checkout.html"; }

renderCart();
