const detailPage = document.getElementById("detailPage");
const params = new URLSearchParams(window.location.search);
const productId = parseInt(params.get("id"), 10);
const product = products.find(item => item.id === productId);
let qty = 1;

function renderRelated(){
    const related = products.filter(i => i.category === product.category && i.id !== product.id).slice(0, 5);
    if(related.length === 0) return "";
    return `
    <h2 class="section-h">Produk Terkait</h2>
    <div class="product-grid">
        ${related.map(item => `
        <article class="product">
            <a class="product-image" href="detail.html?id=${item.id}">
                ${productPic(item)}
                ${discountPercent(item) > 0 ? `<span class="discount-badge">-${discountPercent(item)}%</span>` : ""}
            </a>
            <div class="product-info">
                <a class="product-name" href="detail.html?id=${item.id}">${item.name}</a>
                <div class="price">${rupiah(item.price)}</div>
            </div>
        </article>`).join("")}
    </div>`;
}

function renderReviews(){
    const list = loadStore("nauval_orders", []).filter(o => o.rating && o.items.some(i => i.id === product.id));
    return `<h2 class="section-h">Ulasan Pembeli</h2>` + (list.map(o => `<p><b>${esc(o.addr.name.split(" ")[0])}</b> ${"★".repeat(o.rating)}<br>${esc(o.review || "")}</p>`).join("") || "<p>Belum ada ulasan.</p>");
}
const seen = loadStore("nauval_seen", []);
if(product) saveStore("nauval_seen", [product.id, ...seen.filter(i => i !== product.id)].slice(0, 6));
function renderSeen(){
    const list = seen.filter(i => i !== product.id).map(i => products.find(p => p.id === i)).filter(Boolean);
    return list.length ? `<h2 class="section-h">Terakhir Dilihat</h2><p>${list.map(p => `<a class="chip" href="detail.html?id=${p.id}">${p.name}</a>`).join(" ")}</p>` : "";
}
function renderDetail(){
    if(!product){
        document.title = "Produk tidak ditemukan - Nauval";
        detailPage.innerHTML = `
        <div class="not-found">
            <h1>Produk tidak ditemukan</h1>
            <p>Produk yang Anda cari tidak tersedia.</p>
            <a href="index.html">Kembali ke Beranda</a>
        </div>`;
        return;
    }

    document.title = product.name + " - Nauval";
    const discount = discountPercent(product);
    const fav = favorites.includes(product.id);

    detailPage.innerHTML = `
    <nav class="breadcrumb"><a href="index.html">Beranda</a> › ${product.category} › ${product.name}</nav>

    <section class="detail-card">
        <div class="detail-image">
            ${productPic(product)}
            ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ""}
        </div>

        <div class="detail-info">
            <h1>${product.name}</h1>
            <div class="detail-rating">⭐ ${product.rating} / 5 | Terjual ${product.sold.toLocaleString("id-ID")}</div>

            <div class="detail-price-box">
                ${PROMO.active ? `<div class="promo-tag">11.11 · extra diskon ${PROMO.extraDiscount}% sudah termasuk</div>` : ""}
                <div class="price detail-price">${rupiah(product.price)}
                    ${discount > 0 ? `<span class="old-price">${rupiah(product.oldPrice)}</span>` : ""}
                </div>
                ${discount > 0 ? `<div class="save-note">Hemat ${rupiah(product.oldPrice - product.price)}</div>` : ""}
            </div>

            <p class="detail-desc">${descriptions[product.id] || "Produk pilihan Nauval dengan kualitas terjaga dan pengemasan rapi."}</p>

            <ul class="highlights">
                ${(highlights[product.category] || []).map(h => `<li>${h}</li>`).join("")}
            </ul>

            <table class="spec-table">
                <tr><td>Kategori</td><td>${product.category}</td></tr>
                <tr><td>Rating</td><td>${product.rating} / 5</td></tr>
                <tr><td>Terjual</td><td>${product.sold.toLocaleString("id-ID")}</td></tr>
            </table>

            <div class="qty-row">
                <span>Jumlah</span>
                <div class="qty-control">
                    <button onclick="changeQty(-1)" aria-label="Kurangi jumlah">−</button>
                    <span id="qtyValue">${qty}</span>
                    <button onclick="changeQty(1)" aria-label="Tambah jumlah">+</button>
                </div>
            </div>

            <div class="detail-actions">
                <button class="btn-cart" onclick="addToCart(product.id, qty)">+ Tambah ke Keranjang</button>
                <button class="btn-buy" onclick="buyNow()">Beli Sekarang</button>
                <button class="btn-fav" onclick="favDetail()" aria-label="${fav ? "Hapus dari favorit" : "Tambah ke favorit"}">${fav ? "♥" : "♡"}</button>
            </div>
        </div>
    </section>

    ${renderReviews()}${renderSeen()}${renderRelated()}`;
}

function changeQty(delta){
    qty = Math.min(99, Math.max(1, qty + delta));
    document.getElementById("qtyValue").textContent = qty;
}

function buyNow(){ addToCart(product.id, qty); openCart(); }
function favDetail(){ toggleFavorite(product.id); renderDetail(); }

renderDetail();
