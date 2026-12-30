const getUsers = () => loadStore("nauval_users", []);
const currentUser = () => getUsers().find(u => u.email === loadStore("nauval_session", "")) || null;
const hasAdmin = () => getUsers().some(u => u.role === "admin");

async function hashPass(pass, salt){
    if(!window.crypto?.subtle){
        let h = 5381;
        for(const c of salt + pass) h = (h * 33 ^ c.codePointAt(0)) >>> 0;
        return "s" + h.toString(16);
    }
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + pass));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2,"0")).join("");
}
async function register(name, email, pass, role){
    email = email.trim().toLowerCase();
    if(name.trim().length < 3) return "Nama minimal 3 huruf";
    if(!/^\S+@\S+\.\S+$/.test(email)) return "Email tidak valid";
    if(pass.length < 8) return "Kata sandi minimal 8 karakter";
    const salt = Math.random().toString(36).slice(2);
    const hash = await hashPass(pass, salt);
    const users = getUsers();
    if(users.some(u => u.email === email)) return "Email sudah terdaftar";
    users.push({name:name.trim(), email, salt, hash, role});
    if(!saveStore("nauval_users", users) || !saveStore("nauval_session", email)) return "Akun gagal disimpan. Matikan mode privat atau kosongkan penyimpanan browser.";
    return "";
}
async function login(email, pass){
    const u = getUsers().find(x => x.email === email.trim().toLowerCase());
    if(!u || u.hash !== await hashPass(pass, u.salt)) return "Email atau kata sandi salah";
    saveStore("nauval_session", u.email);
    return "";
}
// Hapus akun: data pribadi dibuang, angka penjualan tetap ada tanpa identitas
function deleteAccount(email){
    const orders = loadStore("nauval_orders", []);
    const mine = orders.filter(o => o.user === email);
    if(mine.some(o => ["Dibayar","Diproses","Dikirim"].includes(o.status))) return "Masih ada pesanan yang berjalan. Selesaikan atau batalkan dulu.";
    mine.forEach(o => {
        if(o.status === "Menunggu Pembayaran"){ adjustStock(o.items, 1); o.status = "Dibatalkan"; }
        o.user = ""; o.addr = {name:"Akun dihapus", phone:"-", address:"-", city:"-", zip:"-"};
        o.note = ""; o.va = ""; delete o.rating; delete o.review; delete o.retur;
    });
    saveStore("nauval_orders", orders);
    saveStore("nauval_users", getUsers().filter(u => u.email !== email));
    // data di perangkat ini (alamat, keranjang, favorit) ikut dibersihkan
    // hanya jika yang dihapus akun yang sedang dipakai (bukan saat admin menghapus pelanggan)
    if(loadStore("nauval_session", "") === email){
        ["nauval_addr","nauval_cart","nauval_fav","nauval_voucher","nauval_seen"].forEach(k => localStorage.removeItem(k));
        saveStore("nauval_session", "");
    }
    return "";
}
function logout(){ saveStore("nauval_session", ""); try{ localStorage.removeItem("nauval_addr"); }catch(e){} location.href = "akun.html"; }

(function(){
    const user = currentUser(), head = document.querySelector && document.querySelector(".header");
    if(head){
        const a = document.createElement("a");
        a.className = "icon-btn";
        a.href = "akun.html";
        a.textContent = "👤";
        a.title = user ? user.name : "Masuk / Daftar";
        a.setAttribute("aria-label", a.title);
        a.style.cssText = "display:grid;place-items:center";
        head.appendChild(a);
    }
    const has = id => !!(document.querySelector && document.querySelector("#" + id));
    if(has("adminPage") && user?.role !== "admin") location.replace("akun.html?next=admin");
    else if(!user && has("checkoutPage")) location.replace("akun.html?next=checkout");
    else if(!user && has("ordersPage")) location.replace("akun.html?next=pesanan");
})();
