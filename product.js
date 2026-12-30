const productContainer = document.getElementById("productContainer");
const maxSold = Math.max(...products.map(p => p.sold));

function soldText(n){
    return n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + "rb" : String(n);
}

function productCard(product, index){
    const discount = discountPercent(product);
    const fav = favorites.includes(product.id);
    return `
    <article class="product" style="--i:${index}">
        <a class="product-image" href="detail.html?id=${product.id}">
            ${productPic(product)}
            ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ""}
            ${PROMO.active ? `<span class="promo-flag">11.11</span>` : ""}
        </a>
        <button class="heart ${fav ? "on" : ""}" onclick="onHeart(${product.id})" aria-label="Favorit">${fav ? "♥" : "♡"}</button>
        <div class="product-info">
            <a class="product-name" href="detail.html?id=${product.id}">${product.name}</a>
            <div class="rating"><span class="stars">★ ${product.rating}</span><span>${soldText(product.sold)} terjual</span></div>
            <div class="sold-bar"><i style="width:${Math.round(product.sold / maxSold * 100)}%"></i></div>
            <div class="price-row">
                <div>
                    <div class="price">${rupiah(product.price)}</div>
                    ${discount > 0 ? `<span class="old-price">${rupiah(product.oldPrice)}</span>` : ""}
                </div>
                <button class="quick-add" onclick="addToCart(${product.id})" aria-label="Tambah ${product.name} ke keranjang">+</button>
            </div>
        </div>
    </article>`;
}

function renderProducts(data){
    if(data.length === 0){
        const msg = favOnly && favorites.length === 0
            ? "Belum ada favorit. Tekan ikon ♡ pada produk untuk menyimpannya di sini."
            : "Produk tidak ditemukan. Coba kata kunci atau kategori lain.";
        productContainer.innerHTML = `<div class="empty-note">${msg}</div>`;
        return;
    }
    productContainer.innerHTML = data.map(productCard).join("");
}
