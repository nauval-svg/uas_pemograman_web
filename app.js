let activeCategory = "Semua";
let activeSort = "terlaris";
let keyword = "";
let favOnly = false;

const icons = {"Semua":"✨","Elektronik":"⚡","Fashion":"👟","Makanan":"🍜","Kecantikan":"💄",
    "Olahraga":"🏅","Rumah Tangga":"🏠","Buku":"📚","Mainan":"🧸","Otomotif":"🏍️"};

const sorters = {
    terlaris: (a,b) => b.sold - a.sold,
    termurah: (a,b) => a.price - b.price,
    termahal: (a,b) => b.price - a.price,
    diskon:   (a,b) => discountPercent(b) - discountPercent(a)
};

function renderCategories(){
    document.getElementById("categoryList").innerHTML = categories.map(c =>
        `<button class="chip ${c === activeCategory ? "on" : ""}" onclick="filterCategory('${c}')">${icons[c] || ""} ${c}</button>`
    ).join("");
}

function applyFilters(){
    const result = products
        .filter(p => (activeCategory === "Semua" || p.category === activeCategory)
            && (p.name.toLowerCase().includes(keyword) || p.category.toLowerCase().includes(keyword))
            && (!favOnly || favorites.includes(p.id)))
        .sort(sorters[activeSort]);
    renderProducts(result);
    renderCategories();
    document.getElementById("favFilter").classList.toggle("on", favOnly);
    document.getElementById("resultCount").textContent = result.length + " produk";
}

function filterCategory(category){ activeCategory = category; applyFilters(); }
function onHeart(id){ toggleFavorite(id); applyFilters(); }
function toggleFavOnly(){ favOnly = !favOnly; applyFilters(); }
function setSort(value){ activeSort = value; document.getElementById("sortSelect").value = value; applyFilters(); }

document.getElementById("searchInput").addEventListener("input", function(){
    keyword = this.value.toLowerCase().trim();
    applyFilters();
});

document.getElementById("sortSelect").addEventListener("change", function(){
    activeSort = this.value;
    applyFilters();
});

// promo 11.11
if(PROMO.active){
    document.getElementById("promoBanner").hidden = false;
    document.getElementById("promoShip").textContent = rupiah(FREE_SHIPPING);
    document.getElementById("flashTitle").textContent = "Flash sale 11.11";
    document.getElementById("shipText").textContent =
        "Untuk belanja minimal " + rupiah(FREE_SHIPPING) + ". Pakai kode " + VOUCHER_CODE + " untuk diskon 10% lagi.";
}

// teks berjalan
document.getElementById("marquee").textContent =
    ((PROMO.active ? "11.11 Mega Sale: extra diskon " + PROMO.extraDiscount + "% semua produk  ✦  " : "") +
    "Gratis ongkir min. belanja " + rupiah(FREE_SHIPPING) + "  ✦  Kode voucher " + VOUCHER_CODE + "  ✦  Diskon sampai " + maxDiscount() + "%  ✦  Kirim cepat ke seluruh Indonesia  ✦  ").repeat(5);

// foto melayang di hero
document.getElementById("heroPhotos").innerHTML =
    [3,4,2].map(id => products.find(p => p.id === id)).filter(Boolean).map(p => `<div>${productPic(p)}</div>`).join("");

document.getElementById("maxDisc").textContent = maxDiscount();

// hitung mundur flash sale (sampai tengah malam)
function tick(){
    const now = new Date();
    const end = new Date(now);
    end.setHours(24,0,0,0);
    const s = Math.floor((end - now) / 1000);
    const two = v => String(v).padStart(2,"0");
    document.getElementById("tH").textContent = two(Math.floor(s / 3600));
    document.getElementById("tM").textContent = two(Math.floor(s % 3600 / 60));
    document.getElementById("tS").textContent = two(s % 60);
}
setInterval(tick, 1000);
tick();

applyFilters();
