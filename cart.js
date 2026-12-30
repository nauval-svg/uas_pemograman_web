// Bersihkan data tersimpan: buang entri rusak atau produk yang sudah tidak ada
let cart = loadStore("nauval_cart", [])
    .filter(item => item && products.some(p => p.id === item.id))
    .map(item => ({id:item.id, quantity:Math.min(maxQty(item.id), Math.max(1, parseInt(item.quantity, 10) || 1))}))
    .filter(item => item.quantity > 0);
let favorites = loadStore("nauval_fav", []).filter(id => products.some(p => p.id === id));

function saveCart(){ saveStore("nauval_cart", cart); }

function addToCart(id, qty = 1){
    const product = products.find(item => item.id === id);
    if(!product) return;

    const existing = cart.find(item => item.id === id);
    const have = existing ? existing.quantity : 0;
    const added = Math.min(qty, maxQty(id) - have);
    if(added <= 0){ showToast(product.stock ? "Sudah mencapai batas stok" : "Stok habis"); return; }
    if(existing) existing.quantity += added;
    else cart.push({id:id, quantity:added});

    saveCart();
    updateCart();
    showToast(added + " x " + product.name + " masuk keranjang ✓");
}

function changeCartQty(id, delta){
    const item = cart.find(item => item.id === id);
    if(!item) return;
    item.quantity = Math.min(maxQty(id), Math.max(1, item.quantity + delta));
    saveCart();
    updateCart();
}

function removeFromCart(id){
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCart();
}

function clearCart(){
    cart = [];
    saveCart();
    updateCart();
}

function toggleFavorite(id){
    favorites = favorites.includes(id) ? favorites.filter(x => x !== id) : [...favorites, id];
    saveStore("nauval_fav", favorites);
    updateCart();
}

function updateCart(){
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCount = document.getElementById("cartCount");
    if(cartCount){
        if(cartCount.textContent !== String(count)){
            cartCount.classList.remove("bump");
            void cartCount.offsetWidth;
            cartCount.classList.add("bump");
        }
        cartCount.textContent = count;
    }
    const favCount = document.getElementById("favCount");
    if(favCount) favCount.textContent = favorites.length;
}

function openCart(){ window.location.href = "cart.html"; }

updateCart();
