const box = document.getElementById("akunPage");
const next = new URLSearchParams(location.search).get("next");
let mode = "masuk";

function show(){
    const u = currentUser();
    const setup = next === "admin" && !hasAdmin();
    if(u && !(next === "admin" && u.role !== "admin")){
        box.innerHTML = `<div class="cart-empty"><div class="cart-empty-icon">👤</div><h1>${esc(u.name)}</h1>
        <p>${esc(u.email)} · ${u.role === "admin" ? "Admin" : "Pelanggan"}</p>
        <a href="${u.role === "admin" ? "admin.html" : "pesanan.html"}">${u.role === "admin" ? "Buka Admin Toko" : "Pesanan Saya"}</a>
        <p><button class="link-danger" onclick="logout()">Keluar</button></p></div>
        <div style="max-width:420px;margin:0 auto">
        ${card("saveProfile", "Ubah profil", inp("pName","Nama","text",u.name) + inp("pEmail","Email","email",u.email) + inp("pPass","Kata sandi saat ini","password"), "Simpan")}
        ${card("savePass", "Ganti kata sandi", inp("oldPass","Kata sandi lama","password") + inp("newPass","Kata sandi baru (min. 8)","password"), "Ganti")}
        ${card("removeMe", "Hapus akun", `<p class="safe full">Permanen. Nama, email, alamat, penilaian, keranjang, dan favorit dihapus. Catatan penjualan disimpan tanpa identitas.</p>` + inp("delPass","Kata sandi","password"), "Hapus akun saya")}
        </div>`;
        return;
    }
    const reg = setup || (mode === "daftar" && next !== "admin");
    const input = (id, label, type, auto) => `<div class="field full"><label for="${id}">${label}</label><input id="${id}" type="${type}" autocomplete="${auto}" required></div>`;
    box.innerHTML = `<form class="co-card" style="max-width:420px;margin:30px auto" onsubmit="send(event, ${reg}, ${setup})">
        <h2>${setup ? "Buat akun admin" : next === "admin" ? "Masuk sebagai admin" : reg ? "Daftar akun pelanggan" : "Masuk"}</h2>
        <div class="co-grid">
        ${reg ? input("aName","Nama","text","name") : ""}
        ${input("aEmail","Email","email","email")}
        ${input("aPass","Kata sandi","password", reg ? "new-password" : "current-password")}
        </div>
        <small class="err" id="aErr"></small>
        <button class="checkout-btn">${reg ? "Daftar" : "Masuk"}</button>
        ${next === "admin" ? "" : `<p class="safe"><button type="button" onclick="mode='${reg ? "masuk" : "daftar"}';show()">${reg ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}</button></p>
        <p class="safe"><a href="akun.html?next=admin">Masuk sebagai admin</a></p>`}
    </form>`;
}
async function send(e, reg, setup){
    e.preventDefault();
    const v = id => document.getElementById(id).value;
    const error = reg ? await register(v("aName"), v("aEmail"), v("aPass"), setup ? "admin" : "pelanggan")
        : await login(v("aEmail"), v("aPass"));
    if(error){ document.getElementById("aErr").textContent = error; return; }
    const u = currentUser();
    if(next === "admin" && u.role !== "admin"){ logout(); return; }
    location.href = u.role === "admin" ? "admin.html" : next === "checkout" ? "checkout.html" : next === "pesanan" ? "pesanan.html" : "index.html";
}

function inp(id, label, type, value = ""){
    return `<div class="field full"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${esc(value)}" required></div>`;
}
function card(fn, title, fields, button){
    return `<form class="co-card" style="margin-bottom:16px" onsubmit="event.preventDefault();${fn}()"><h2>${title}</h2><div class="co-grid">${fields}</div><small class="err" id="m_${fn}" role="status"></small><button class="checkout-btn">${button}</button></form>`;
}
const val = id => document.getElementById(id).value;
const say = (fn, text) => document.getElementById("m_" + fn).textContent = text;
async function checkPass(pass){
    const u = currentUser();
    return !!u && u.hash === await hashPass(pass, u.salt);
}
async function saveProfile(){
    const name = val("pName").trim(), email = val("pEmail").trim().toLowerCase();
    if(!await checkPass(val("pPass"))) return say("saveProfile", "Kata sandi salah");
    if(name.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) return say("saveProfile", "Nama atau email tidak valid");
    const users = getUsers(), old = currentUser().email;
    if(email !== old && users.some(u => u.email === email)) return say("saveProfile", "Email sudah terdaftar");
    Object.assign(users.find(u => u.email === old), {name, email});
    const orders = loadStore("nauval_orders", []);
    orders.forEach(o => { if(o.user === old) o.user = email; });
    saveStore("nauval_orders", orders); saveStore("nauval_users", users); saveStore("nauval_session", email);
    show(); say("saveProfile", "Profil disimpan ✓");
}
async function savePass(){
    if(!await checkPass(val("oldPass"))) return say("savePass", "Kata sandi lama salah");
    if(val("newPass").length < 8) return say("savePass", "Minimal 8 karakter");
    const users = getUsers(), u = users.find(x => x.email === currentUser().email);
    u.hash = await hashPass(val("newPass"), u.salt);
    saveStore("nauval_users", users); show(); say("savePass", "Kata sandi diganti ✓");
}
async function removeMe(){
    if(!await checkPass(val("delPass"))) return say("removeMe", "Kata sandi salah");
    const u = currentUser();
    const lastAdmin = u.role === "admin" && getUsers().filter(x => x.role === "admin").length === 1;
    if(!confirm(lastAdmin ? "Ini satu-satunya akun admin. Setelah dihapus, siapa pun di browser ini bisa membuat admin baru. Lanjutkan?" : "Hapus akun secara permanen?")) return;
    const error = deleteAccount(u.email);
    if(error) return say("removeMe", error);
    location.href = "index.html";
}
show();
