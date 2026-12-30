// Terapkan tema tersimpan sebelum halaman digambar (mencegah kedip terang -> gelap)
(function(){
    try{
        var saved = JSON.parse(localStorage.getItem("nauval_theme"));
        if(saved === "dark" || saved === "light") document.documentElement.dataset.theme = saved;
    }catch(e){}
})();
