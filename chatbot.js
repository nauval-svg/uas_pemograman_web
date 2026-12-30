// Chatbot dasar: jawaban berdasarkan kata kunci, tanpa server
(() => {
    const css = document.createElement("style");
    css.textContent = `.bot-btn{position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:90;width:54px;height:54px;border-radius:50%;border:0;background:#5a4bff;color:#fff;font-size:24px;cursor:pointer}
.bot{position:fixed;right:16px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:90;width:min(320px,calc(100vw - 32px));background:#fff;color:#181822;border:1px solid #ccc;border-radius:16px;padding:12px;box-shadow:0 10px 30px #0004;font-size:14px}
.bot[hidden]{display:none}.bot-log{height:min(260px,40vh);overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin:8px 0}
.bot-log p{margin:0;padding:8px 10px;border-radius:10px;background:#eeeef6;align-self:flex-start;max-width:90%}
.bot-log p.me{background:#5a4bff;color:#fff;align-self:flex-end}
.bot form{display:flex;gap:6px}.bot input{flex:1;min-width:0;padding:8px;font-size:16px}`;
    document.head.append(css);
    document.body.insertAdjacentHTML("beforeend", `<button class="bot-btn" aria-label="Buka chat">💬</button>
    <div class="bot" hidden><b>Asisten Nauval</b><div class="bot-log" role="log"></div><form><input aria-label="Pertanyaan" placeholder="Tulis pertanyaan..." autocomplete="off"><button>Kirim</button></form></div>`);
    const box = document.querySelector(".bot"), log = box.querySelector(".bot-log"), input = box.querySelector("input");
    const add = (text, cls = "") => {
        const p = document.createElement("p");
        p.textContent = text; p.className = cls; log.append(p); log.scrollTop = log.scrollHeight;
    };
    const rules = [
        [/ongkir|kirim|pengiriman|sampai/, "Pilihan kirim ada di checkout: Reguler, Express (1-2 hari kerja), dan Same Day. Gratis ongkir Reguler berlaku di atas batas belanja tertentu yang tertera di checkout."],
        [/lacak|resi|status|pesanan/, "Buka menu Pesanan untuk melihat status, nomor resi, dan perkiraan tiba."],
        [/bayar|pembayaran|cod|transfer/, "Metode pembayaran dipilih saat checkout, termasuk Bayar di Tempat (COD). Pembayaran di versi demo ini masih simulasi."],
        [/hapus akun|password|sandi|akun|daftar|login|masuk/, "Buka ikon 👤 untuk daftar, masuk, ubah profil, ganti kata sandi, atau hapus akun."],
        [/retur|refund|kembali|garansi|komplain/, "Retur bisa diajukan dari menu Pesanan setelah pesanan berstatus Selesai, lalu ditinjau admin."],
        [/^(halo|hai|hi|pagi|siang|malam)\b/, "Halo! Anda bisa bertanya soal ongkir, pembayaran, lacak pesanan, akun, atau harga produk."]
    ];
    function reply(q){
        const found = typeof products === "undefined" ? [] : products.filter(p => q.split(/\s+/).some(w => w.length > 3 && !["harga","stok","produk","berapa","kirim"].includes(w) && p.name.toLowerCase().includes(w)));
        const rule = rules.find(r => r[0].test(q));
        if(found.length) return found.slice(0, 3).map(p => `${p.name}: Rp${p.price.toLocaleString("id-ID")}, stok ${p.stock}`).join(" | ");
        return rule ? rule[1] : "Maaf, saya belum paham. Coba tanya soal ongkir, pembayaran, lacak pesanan, akun, atau nama produk.";
    }
    document.querySelector(".bot-btn").onclick = () => {
        box.hidden = !box.hidden;
        if(!log.childElementCount) add(reply("halo"));
        if(!box.hidden) input.focus();
    };
    box.querySelector("form").onsubmit = e => {
        e.preventDefault();
        const q = input.value.trim();
        if(!q) return;
        add(q, "me"); input.value = ""; add(reply(q.toLowerCase()));
    };
})();
