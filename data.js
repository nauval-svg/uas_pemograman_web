// PROMO 11.11
// Aktif otomatis setiap tanggal 11 November (jam perangkat pengunjung).
// Untuk mencoba di hari lain, ubah FORCE_PROMO menjadi true.
const FORCE_PROMO = false;
const PROMO = (function(){
    const d = new Date();
    return {
        active: FORCE_PROMO || (d.getMonth() === 10 && d.getDate() === 11),
        extraDiscount: 11,      // diskon tambahan semua produk (%)
        freeShipping: 111000    // minimal belanja gratis ongkir saat promo
    };
})();

// Data produk Nauval: [id, nama, kategori, harga, harga coret, rating, terjual, emoji]
const products = [
[1,"Smartphone Android","Elektronik",2500000,3000000,4.9,1200,"📱"],
[2,"Laptop Gaming","Elektronik",7500000,8500000,4.8,850,"💻"],
[3,"Headset Wireless","Elektronik",350000,500000,4.7,2300,"🎧"],
[4,"Sepatu Sneakers","Fashion",450000,600000,4.9,1800,"👟"],
[5,"Tas Fashion","Fashion",250000,350000,4.8,950,"🎒"],
[6,"Kaos Premium","Fashion",120000,175000,4.8,2100,"👕"],
[7,"Burger Spesial","Makanan",35000,45000,4.9,3200,"🍔"],
[8,"Pizza Large","Makanan",75000,100000,4.8,1900,"🍕"],
[9,"Lipstik Matte","Kecantikan",85000,120000,4.8,2700,"💄"],
[10,"Serum Wajah","Kecantikan",130000,180000,4.9,3100,"🧴"],
[11,"Bola Futsal","Olahraga",150000,200000,4.7,1400,"⚽"],
[12,"Dumbbell Set","Olahraga",320000,420000,4.8,900,"🏋️"],
[13,"Wajan Anti Lengket","Rumah Tangga",95000,140000,4.7,2000,"🍳"],
[14,"Lampu LED Hemat Energi","Rumah Tangga",45000,65000,4.8,4200,"💡"],
[15,"Novel Bestseller","Buku",89000,110000,4.9,1600,"📚"],
[16,"Buku Catatan Premium","Buku",40000,55000,4.7,2500,"📓"],
[17,"Boneka Teddy Bear","Mainan",110000,150000,4.9,1750,"🧸"],
[18,"Mobil Remote Control","Mainan",210000,280000,4.6,980,"🚗"],
[19,"Helm Full Face","Otomotif",380000,500000,4.8,1300,"🪖"],
[20,"Toolkit Set Lengkap","Otomotif",175000,230000,4.7,760,"🔧"],
[21,"Smartwatch Fitness","Elektronik",650000,850000,4.7,1500,"⌚"],
[22,"Powerbank 20000mAh","Elektronik",220000,300000,4.8,3400,"🔋"],
[23,"Jaket Hoodie","Fashion",199000,275000,4.8,2200,"🧥"],
[24,"Topi Baseball","Fashion",65000,90000,4.7,1900,"🧢"],
[25,"Nasi Goreng Spesial","Makanan",28000,35000,4.9,4100,"🍛"],
[26,"Kopi Susu Botol","Makanan",22000,30000,4.8,5200,"☕"],
[27,"Sunscreen SPF 50","Kecantikan",95000,130000,4.8,2900,"🧴"],
[28,"Raket Badminton","Olahraga",275000,350000,4.7,1100,"🏸"],
[29,"Set Peralatan Makan","Rumah Tangga",150000,210000,4.8,1700,"🍽️"],
[30,"Buku Resep Nusantara","Buku",120000,160000,4.9,830,"📖"],
[31,"Puzzle 1000 Keping","Mainan",98000,130000,4.7,1050,"🧩"],
[32,"Sarung Tangan Motor","Otomotif",85000,120000,4.6,1250,"🧤"]
].map(a => ({id:a[0],name:a[1],category:a[2],price:a[3],oldPrice:a[4],rating:a[5],sold:a[6],image:a[7]}));

// Perubahan dari pemilik toko (admin.html)
function loadShop(){
    let s = null;
    try{ s = JSON.parse(localStorage.getItem("nauval_shop")); }catch(e){}
    return {edit:(s && s.edit) || {}, added:(s && s.added) || [], removed:(s && s.removed) || []};
}
function saveShop(s){ try{ localStorage.setItem("nauval_shop", JSON.stringify(s)); }catch(e){} }
const shop = loadShop();
products.push(...shop.added.map(p => ({...p})));
products.forEach(p => {
    Object.assign(p, {stock:50}, shop.edit[p.id]);
    p.oldPrice = Math.max(p.oldPrice, p.price);
});
for(let i = products.length - 1; i >= 0; i--) if(shop.removed.includes(products[i].id)) products.splice(i, 1);
function maxQty(id){
    const p = products.find(x => x.id === id);
    return p ? Math.min(99, p.stock) : 0;
}
// sign -1 = stok terjual, +1 = stok kembali karena batal
function adjustStock(items, sign){
    const s = loadShop();
    items.forEach(i => {
        const p = products.find(x => x.id === i.id);
        if(!p) return;
        p.stock = Math.max(0, p.stock + sign * i.quantity);
        s.edit[i.id] = {...s.edit[i.id], stock:p.stock};
    });
    saveShop(s);
}

// Saat promo: harga semua produk turun 11% lagi (harga coret tetap harga asli)
if(PROMO.active){
    products.forEach(p => {
        p.price = Math.round(p.price * (100 - PROMO.extraDiscount) / 100 / 100) * 100;
    });
}

const categories = ["Semua", ...new Set(products.map(p => p.category))];

// FOTO PRODUK: taruh gambar sejajar dengan index.html, contoh:
// 1:"smartphone.jpg", 2:"laptop.jpg"
// Produk tanpa foto tetap tampil dengan emoji.
const photos = {
1:"smartphone_android.jpg",
2:"laptop_gaming.jpg",
3:"headset_wireless.jpg",
4:"sepatu_sneakers.jpg",
5:"tas_fashion.jpg",
6:"kaos_premium.jpg",
7:"burger_spesial.jpg",
8:"pizza_large.jpg",
9:"lipstik_matte.jpg",
10:"serum_wajah.jpg",
11:"bola_futsal.jpg",
12:"dumbbell_set.jpg",
13:"wajan_anti_lengket.jpg",
14:"lampu_led_hemat_energi.jpg",
15:"novel_bestseller.jpg",
16:"buku_catatan_premium.jpg",
17:"boneka_teddy_bear.jpg",
18:"mobil_remote_control.jpg",
19:"helm_full_face.jpg",
20:"toolkit_set_lengkap.jpg",
21:"smartwatch_fitness.jpg",
22:"powerbank_20000mah.jpg",
23:"jaket_hoodie.jpg",
24:"topi_baseball.jpg",
25:"nasi_goreng_spesial.jpg",
26:"kopi_susu_botol.jpg",
27:"sunscreen_spf_50.jpg",
28:"raket_badminton.jpg",
29:"set_peralatan_makan.jpg",
30:"buku_resep_nusantara.jpg",
31:"puzzle_1000_keping.jpg",
32:"sarung_tangan_motor.jpg"
};

const descriptions = {
1:"Smartphone Android dengan layar AMOLED terang, kamera utama beresolusi tinggi, dan baterai yang tahan seharian. Cocok untuk bekerja, hiburan, dan foto sehari-hari.",
2:"Laptop gaming bertenaga dengan prosesor dan kartu grafis kencang, layar refresh rate tinggi, serta sistem pendingin untuk sesi main yang panjang.",
3:"Headset nirkabel dengan koneksi Bluetooth stabil, suara bass yang padat, mikrofon jernih, dan bantalan telinga empuk untuk pemakaian lama.",
4:"Sepatu sneakers bersol empuk dan ringan, dengan bahan atas yang bernapas. Gayanya netral sehingga mudah dipadukan untuk kuliah, kerja, atau santai.",
5:"Tas fashion dengan ruang lega, beberapa kantong dalam, dan tali yang nyaman. Bahannya kuat dan tampilannya rapi untuk aktivitas harian.",
6:"Kaos berbahan katun premium yang lembut, adem, dan tidak mudah melar. Potongannya pas, warna tahan lama setelah dicuci.",
7:"Burger dengan roti lembut, patty juicy, sayuran segar, dan saus khas. Disajikan dengan kentang goreng, dibuat saat dipesan, dan dikemas agar tetap hangat.",
8:"Pizza ukuran large dengan adonan renyah di pinggir, keju melimpah, dan topping lengkap. Pas disantap berempat atau untuk acara kumpul.",
9:"Lipstik matte berpigmen kuat dengan tekstur ringan yang tidak lengket. Warnanya tahan lama dan nyaman dipakai seharian.",
10:"Serum wajah dengan formula ringan yang cepat meresap. Membantu menjaga kelembapan dan membuat kulit tampak lebih cerah dan halus.",
11:"Bola futsal dengan lapisan sintetis tahan gesek, pantulan stabil, dan jahitan kuat. Cocok untuk latihan maupun pertandingan.",
12:"Dumbbell set dengan beban yang bisa diatur, pegangan anti slip, dan bahan kokoh. Praktis untuk latihan kekuatan di rumah.",
13:"Wajan berlapis anti lengket sehingga memasak butuh sedikit minyak dan mudah dibersihkan. Panasnya merata dan gagangnya tidak ikut panas.",
14:"Lampu LED hemat energi dengan cahaya terang, daya rendah, dan umur pakai panjang. Cocok untuk ruang tamu, kamar, hingga dapur.",
15:"Novel terlaris dengan alur memikat dan mudah diikuti. Dicetak pada kertas yang nyaman dibaca, teman pas untuk waktu santai.",
16:"Buku catatan dengan sampul tegas dan kertas tebal yang tidak tembus tinta. Cocok untuk jurnal, catatan kuliah, atau rencana kerja.",
17:"Boneka teddy bear berbulu halus dengan isian empuk. Nyaman dipeluk anak-anak dan cocok menjadi hadiah ulang tahun.",
18:"Mobil remote control dengan roda tahan banting, kendali responsif, dan baterai isi ulang. Seru dimainkan di dalam maupun luar rumah.",
19:"Helm full face dengan cangkang kuat, visor bening anti gores, dan busa dalam yang nyaman. Ventilasinya menjaga kepala tetap sejuk.",
20:"Toolkit lengkap berisi kunci, obeng, dan perlengkapan dasar dalam satu kotak rapi. Berguna untuk perawatan ringan kendaraan.",
21:"Smartwatch dengan pemantau detak jantung, langkah, dan tidur, plus notifikasi dari ponsel. Baterainya awet dan tahan percikan air.",
22:"Powerbank berkapasitas besar yang bisa mengisi ponsel beberapa kali. Dilengkapi beberapa port dan perlindungan arus pendek.",
23:"Jaket hoodie berbahan fleece lembut yang hangat tanpa terasa berat. Ada kantong depan dan tudung, nyaman untuk santai maupun bepergian.",
24:"Topi baseball dengan bahan katun yang adem, pengait yang bisa diatur, dan bentuk yang tetap rapi meski sering dipakai.",
25:"Nasi goreng dengan bumbu rempah yang pas, udang segar, telur, serta kerupuk dan irisan sayur. Dimasak panas dan dikemas rapat.",
26:"Kopi susu dalam botol dengan perpaduan espresso dan susu yang seimbang, tidak terlalu manis. Siap diminum dingin kapan saja.",
27:"Sunscreen SPF 50 bertekstur ringan, tidak berminyak, dan tanpa white cast. Melindungi dari sinar UV dan nyaman di bawah makeup.",
28:"Raket badminton ringan dengan rangka kokoh dan senar responsif. Mantap untuk smash dan nyaman untuk pemula maupun pemain rutin.",
29:"Set peralatan makan lengkap berisi piring, sendok, dan garpu dengan bahan aman untuk makanan. Rapi untuk keluarga atau hadiah pindah rumah.",
30:"Kumpulan resep masakan Nusantara dengan langkah jelas dan takaran yang mudah diikuti. Cocok untuk pemula yang ingin belajar masak.",
31:"Puzzle 1000 keping dengan gambar tajam dan potongan presisi. Melatih fokus dan sabar, asyik dikerjakan sendiri atau bersama keluarga.",
32:"Sarung tangan motor dengan pelindung buku jari dan telapak anti slip. Tetap fleksibel untuk mengerem dan memegang gas dengan nyaman."
};

shop.added.forEach(p => { descriptions[p.id] = p.desc || p.name; });

const highlights = {
"Elektronik":["Dikemas aman dengan bubble wrap","Dicek fungsinya sebelum dikirim","Bantuan klaim garansi"],
"Fashion":["Bahan nyaman dan tidak mudah luntur","Cek ukuran sebelum membeli","Pengemasan rapi"],
"Makanan":["Dibuat segar saat dipesan","Kemasan rapat dan higienis","Sebaiknya segera dikonsumsi"],
"Kecantikan":["Aman untuk pemakaian harian","Segel produk utuh","Uji dulu di area kecil kulit"],
"Olahraga":["Bahan tahan lama","Cocok untuk pemula hingga rutin","Dikemas aman"],
"Rumah Tangga":["Praktis dan mudah dirawat","Bahan aman dipakai","Dikemas rapi"],
"Buku":["Kondisi baru dan bersegel","Kertas nyaman dibaca","Cocok untuk hadiah"],
"Mainan":["Aman untuk anak","Cocok untuk hadiah","Dikemas rapi"],
"Otomotif":["Kuat dan fungsional","Cocok untuk pemakaian harian","Dikemas aman"]
};

const FREE_SHIPPING = PROMO.active ? PROMO.freeShipping : 500000;
const SHIPPING_COST = 20000;
const VOUCHER_CODE = "NAUVAL10";
