function rupiah(number){
    return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(number);
}

function discountPercent(product){
    if(!product.oldPrice || product.oldPrice <= product.price) return 0;
    return Math.round((product.oldPrice - product.price) / product.oldPrice * 100);
}

// Foto produk: coba .jpg, lalu .png, .webp, .jpeg. Jika semuanya gagal tampil emoji.
const PHOTO_EXT = ["jpg","png","webp","jpeg"];
function nextPhoto(img){
    const i = +img.dataset.try + 1;
    if(i < PHOTO_EXT.length){ img.dataset.try = i; img.src = img.dataset.base + "." + PHOTO_EXT[i]; }
    else img.replaceWith(Object.assign(document.createElement("span"),{textContent:img.dataset.emoji}));
}
function productPic(product){
    const src = photos[product.id];
    if(!src) return `<span>${product.image}</span>`;
    if(src.startsWith("data:")) return `<img src="${src}" data-try="99" data-emoji="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="nextPhoto(this)">`;
    const base = src.replace(/\.\w+$/, "");
    return `<img src="${base}.${PHOTO_EXT[0]}" data-base="${base}" data-try="0" data-emoji="${product.image}" alt="${product.name}" loading="lazy" decoding="async" onerror="nextPhoto(this)">`;
}

function showToast(message){
    let toast = document.getElementById("toast");
    if(!toast){
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// Baca localStorage dengan aman. Jika tipe datanya tidak sama dengan fallback
// (mis. data rusak: objek padahal harus array), pakai fallback.
function loadStore(key, fallback){
    try{
        const value = JSON.parse(localStorage.getItem(key));
        if(value === null || value === undefined) return fallback;
        if(Array.isArray(fallback) !== Array.isArray(value)) return fallback;
        return value;
    }catch(e){ return fallback; }
}

// Diskon terbesar di seluruh produk (dipakai untuk teks promo)
function maxDiscount(){
    return Math.max(0, ...products.map(discountPercent));
}

function saveStore(key, value){
    try{ localStorage.setItem(key, JSON.stringify(value)); return true; }catch(e){ return false; }
}

// Tema terang / gelap
function toggleTheme(){
    const root = document.documentElement;
    const dark = root.dataset.theme
        ? root.dataset.theme === "dark"
        : matchMedia("(prefers-color-scheme:dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    saveStore("nauval_theme", root.dataset.theme);
}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
