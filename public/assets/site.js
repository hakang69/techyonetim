/* techyonetim.com — ortak betik: eski çapa yönlendirmesi, uygunluk aracı, zincir uyum taraması, iletişim formu. */

/* Eski tek sayfa çapaları yeni sayfalara gider */
(function () {
  var yeni = { "#kvkk": "/kvkk/", "#gizlilik": "/gizlilik/", "#uygunluk": "/uygunluk-kontrolu/" };
  if (location.pathname === "/" && yeni[location.hash]) location.replace(yeni[location.hash]);
})();

/* UYGUNLUK KONTROLÜ — ortak tanımlar (araç ve iletişim formu birlikte kullanır) */
var UYG_ETIKET = {
  toplam: { mikro: "10'dan az", kucuk: "10 – 24", orta: "25 – 99", buyuk: "100 ve üzeri" },
  arge: { a: "10'dan az", b: "10 – 14", c: "15 – 29", d: "30 ve üzeri" },
  faaliyet: { yazilim: "Yazılım geliştirme", urun: "Ürün Ar-Ge'si / imalat", tasarim: "Tasarım", belirsiz: "Henüz net değil" },
  istisna: { yok: "Yok / henüz başlamadık", dusuk: "500.000 TL'nin altında", orta: "500.000 TL – 5.000.000 TL'nin altı", yuksek: "5.000.000 TL ve üzeri" }
};
var UYG_KISA = { toplam: "t", arge: "a", faaliyet: "f", istisna: "i" };

function uygunlukSonucu(S) {
      if (!S.toplam || !S.arge || !S.faaliyet) {
        return { show: false, verdict: '', title: '', body: [], flags: [], hasFlags: false };
      }
  
      const argeYeterli = (S.arge === 'c' || S.arge === 'd');
      const tasarimYeterli = (S.arge === 'b' || argeYeterli);
      let verdict, title, body = [];
  
      if (S.toplam === 'mikro' && S.arge === 'a') {
        verdict = 'Şu an uygun görünmüyor';
        title = 'Bu ölçekte önce başka bir yol daha mantıklı olabilir';
        body = [
          { t: 'On kişinin altındaki bir yapıda teknopark süreci kurulabilir, ancak sürecin sabit iş yükü ölçeğe bölünemediği için maliyeti çoğu zaman faydasını karşılamaz.' },
          { t: 'Bizim çalışma modelimiz tek seferlik başvurular değil, sürekli yürütülen programlar üzerine kurulu — bu aşamada size uygun olmayabilir. Ekibiniz büyüdüğünde ya da bir TÜBİTAK veya KOSGEB programına başvurmayı düşündüğünüzde konuşalım.' }
        ];
      } else if (S.faaliyet === 'tasarim' && tasarimYeterli) {
        verdict = 'Tasarım Merkezi eşiğini karşılıyorsunuz';
        title = 'Tasarım Merkezi ve Teknopark, ikisi de değerlendirilebilir';
        body = [{ t: 'Tasarım Merkezi için asgari 10 tasarım personeli şartını karşılıyorsunuz. Tasarım Merkezi kendi tesisinizde kurulur; Teknopark ise bölge içinde faaliyet gerektirir. Hangisinin daha uygun olduğu tesis yapınıza ve çalışma düzeninize bağlı.' }];
      } else if (argeYeterli && (S.faaliyet === 'yazilim' || S.faaliyet === 'urun')) {
        verdict = 'Ar-Ge Merkezi eşiğini karşılıyorsunuz';
        title = 'Ar-Ge Merkezi ve Teknopark, ikisi de değerlendirilebilir';
        body = [
          { t: 'Ar-Ge Merkezi için asgari 15 tam zaman eşdeğer Ar-Ge personeli şartını karşılıyorsunuz. Belirli sektörlerde bu eşik 30 olarak uygulanır — faaliyet konunuzun hangi grupta olduğunu görüşmede netleştiriyoruz.' },
          { t: 'Ar-Ge Merkezi kendi tesisinizde kurulur ve coğrafi kısıt getirmez; Teknopark bölge içinde faaliyet gerektirir ama kurulum eşiği daha düşüktür. İkisi birlikte de yürütülebilir.' }
        ];
      } else if (S.faaliyet === 'belirsiz') {
        verdict = 'Önce faaliyet tanımı';
        title = 'Model seçiminden önce faaliyetin tanımlanması gerekiyor';
        body = [
          { t: 'Hangi modele uygun olduğunuz, faaliyetinizin Ar-Ge, yazılım geliştirme veya tasarım olarak nasıl tanımlanacağına bağlı. Bu tanım hem başvurunun kabulünü hem sonraki denetimleri doğrudan etkiler.' },
          { t: 'Durum analizinde faaliyetinizi Oslo ve Frascati kılavuzları çerçevesinde değerlendirip hangi kapının açık olduğunu netleştiriyoruz.' }
        ];
      } else {
        verdict = 'Teknopark yolu uygun';
        title = 'Ar-Ge Merkezi eşiğinin altındasınız — Teknopark tarafına bakalım';
        body = [
          { t: 'Ar-Ge, yazılım veya tasarım personeli sayınız Ar-Ge Merkezi için gereken 15 kişilik eşiğin altında. Bu bir engel değil: Teknopark statüsünde böyle bir asgari personel şartı yok, teşvik seti ise büyük ölçüde benzer.' },
          { t: "Ekibiniz büyüdükçe Ar-Ge Merkezi'ne geçiş de gündeme gelebilir; yapıyı baştan buna uygun kurmak, sonradan taşımaktan kolaydır." }
        ];
      }
  
      const flags = [];
      if (S.istisna === 'orta') {
        flags.push({ head: 'Tasdik zorunluluğu kapsamında olabilirsiniz.', rest: 'Tek kalemde 500.000 TL, toplamda 1.000.000 TL eşiği aşıldığında tasdik raporu zorunlu; beyanname süresini takip eden iki ay içinde ibraz edilmezse hak kaybı doğuyor.' });
      }
      if (S.istisna === 'yuksek') {
        flags.push({ head: 'Tasdik zorunluluğu kapsamındasınız.', rest: 'Eşik aşıldığında rapor, beyanname süresini takip eden iki ay içinde ibraz edilmelidir.' });
        flags.push({ head: 'Girişim sermayesi fonu yükümlülüğünüz var.', rest: "Alt sınır 10803 sayılı Karar ile 5.000.000 TL'ye yükseldi. Yararlanılan tutarın %3'ü fon olarak ayrılıp süresinde yatırıma yönlendirilmezse, tutarın %20'si istisna dışına çıkıyor." });
      }
      if (S.toplam === 'buyuk' && !argeYeterli) {
        flags.push({ head: 'Ar-Ge kadronuz eşiğin altında görünüyor.', rest: 'Mevcut kadronun ne kadarının Ar-Ge personeli olarak tanımlanabileceği çoğu firmada beklenenden fazla çıkıyor — bu ayrım başvuru öncesinde yapılmalı.' });
      }
  
      return { show: true, verdict, title, body, flags, hasFlags: flags.length > 0 };
    }

/* UYGUNLUK KONTROLÜ — cevaplar tarayıcıdan çıkmaz */
(function () {
  var kutu = document.getElementById("uyg-sonuc");
  if (!kutu) return;
  var base = "font-family: inherit; font-size: 13.5px; font-weight: 500; padding: 9px 16px; border-radius: 999px; cursor: pointer; transition: all .2s cubic-bezier(.22,.61,.36,1); ";
  var SECILI = base + "border: 1px solid #e2d3c4; background: #f4ece4; color: #8a5a3c; font-weight: 700; box-shadow: 0 6px 14px -8px rgba(138,90,60,0.35);";
  var BOS = base + "border: 1px solid var(--hair); background: var(--surface); color: var(--text);";
  var S = {};

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function ciz() {
    document.querySelectorAll("button[data-q]").forEach(function (b) {
      var secili = S[b.getAttribute("data-q")] === b.getAttribute("data-v");
      b.setAttribute("style", secili ? SECILI : BOS);
      b.setAttribute("aria-pressed", secili ? "true" : "false");
    });
    var r = uygunlukSonucu(S);
    if (!r.show) { kutu.innerHTML = ""; return; }
    var html = '<div style="padding: 24px 26px; background: var(--wash); border-top: 1px solid var(--hair);">' +
      '<span style="display: inline-block; font-size: 11.5px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding: 4px 10px; margin-bottom: 12px; border: 1.5px solid var(--accent); color: var(--accent);">' + esc(r.verdict) + "</span>" +
      '<h4 style="font-size: 19px; font-weight: 600; margin: 0 0 10px;">' + esc(r.title) + "</h4>" +
      '<div style="display: flex; flex-direction: column; gap: 10px;">' +
      r.body.map(function (b) { return '<p style="font-size: 14.5px; line-height: 1.6; margin: 0;">' + esc(b.t) + "</p>"; }).join("") + "</div>";
    if (r.hasFlags) {
      html += '<div style="margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--accent); display: flex; flex-direction: column; gap: 8px;">' +
        r.flags.map(function (f) { return '<p style="font-size: 13.5px; line-height: 1.55; margin: 0;"><strong>' + esc(f.head) + "</strong> " + esc(f.rest) + "</p>"; }).join("") + "</div>";
    }
    var kod = Object.keys(UYG_KISA).filter(function (k) { return S[k]; })
      .map(function (k) { return UYG_KISA[k] + ":" + S[k]; }).join(",");
    kutu.innerHTML = html +
      '<p style="margin: 18px 0 0; display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center;">' +
      '<a class="btn btn-p" href="/iletisim/#uyg=' + kod + '">Bu sonuçla görüşme talep edin →</a>' +
      '<a class="kart-link" style="margin-top: 0;" href="/teknopark-tesvikleri/">Teşviklerin ayrıntısı</a></p>' +
      '<p style="margin: 10px 0 0; font-size: 12.5px; line-height: 1.5; color: var(--faint);">Cevaplarınız iletişim formundaki mesaj alanına aktarılır; formu siz göndermedikçe hiçbir yere iletilmez.</p></div>';
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-q]") : null;
    if (!b) return;
    S[b.getAttribute("data-q")] = b.getAttribute("data-v");
    ciz();
  });
  ciz();
})();



/* Uygunluk sonucundan gelindiyse: cevapları mesaj alanına yaz, çapayı adres çubuğundan sil.
   Çapa (#) sunucuya gönderilmez; veri yalnızca ziyaretçi formu gönderirse bize ulaşır. */
(function () {
  var m = /^#uyg=([a-z0-9:,]+)$/.exec(location.hash);
  var mesaj = document.getElementById("f-mesaj");
  if (!m || !mesaj) return;
  if (window.history && history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  var ters = { t: "toplam", a: "arge", f: "faaliyet", i: "istisna" }, S = {};
  m[1].split(",").forEach(function (p) {
    var kv = p.split(":"), k = ters[kv[0]];
    if (k && UYG_ETIKET[k][kv[1]]) S[k] = kv[1];
  });
  var r = uygunlukSonucu(S);
  if (!r.show) return;
  var satirlar = [
    "Uygunluk kontrolü sonucum: " + r.verdict + ".",
    "Toplam personel: " + UYG_ETIKET.toplam[S.toplam],
    "Ar-Ge, yazılım veya tasarım personeli: " + UYG_ETIKET.arge[S.arge],
    "Faaliyet: " + UYG_ETIKET.faaliyet[S.faaliyet]
  ];
  if (S.istisna) satirlar.push("Yıllık istisna tutarı: " + UYG_ETIKET.istisna[S.istisna]);
  if (!mesaj.value) mesaj.value = satirlar.join("\n") + "\n\n";
  var per = document.getElementById("f-per");
  if (per) for (var i = 0; i < per.options.length; i++) {
    if (per.options[i].text === UYG_ETIKET.toplam[S.toplam]) { per.selectedIndex = i; break; }
  }
  var not = document.createElement("p");
  not.id = "uyg-not";
  not.textContent = "Uygunluk kontrolündeki cevaplarınız mesaj alanına eklendi. Göndermeden önce düzenleyebilir ya da silebilirsiniz; formu siz göndermedikçe hiçbir yere iletilmez.";
  not.style.cssText = "margin: 0 0 16px; font-size: 13.5px; line-height: 1.55; color: #8a5a3c; background: #f4ece4; border-radius: 12px; padding: 12px 14px;";
  var alanlar = document.querySelector('[data-r="fields"]');
  if (alanlar) alanlar.parentNode.insertBefore(not, alanlar);
})();

/* =================================================================
   İLETİŞİM FORMU — Tech Yönetim
   Web3Forms erişim anahtarınızı tırnakların arasına yapıştırın.
   Anahtar girilmezse form, e-posta uygulamasını açan yedeğe düşer;
   hiçbir talep sessizce kaybolmaz.
   ================================================================= */
window.__W3F_KEY = "b66cfd25-1143-45be-97ad-d44d0f086f1c"; /* info@techyonetim.com hesabı, 06.12.2026 */
(function () {
  var ALICI = "info@techyonetim.com", TEL = "+90 535 573 02 69";
  var busy = false;

  function box(btn) {
    var el = document.getElementById("__form_msg");
    if (!el || !el.isConnected) {
      el = document.createElement("p");
      el.id = "__form_msg";
      el.style.cssText = "margin:14px 0 0;font-size:13.5px;line-height:1.5;display:none";
    }
    if (el.parentNode !== btn.parentNode) btn.parentNode.insertBefore(el, btn.nextSibling);
    return el;
  }
  function say(btn, t, c) { var e = box(btn); e.textContent = t; e.style.color = c; e.style.display = "block"; }
  function val(id) { var e = document.getElementById(id); return e ? (e.value || "").trim() : ""; }

  /* Olay delegasyonu: tasarım motoru DOM'u yeniden çizse de bağlantı kopmaz */
  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("button") : null;
    if (!btn || !/Talebi g[oö]nder/i.test(btn.textContent) || busy) return;
    ev.preventDefault();

    var kvkk = document.getElementById("f-kvkk");
    var d = {
      "Şirket": val("f-sirket"), "Ad soyad": val("f-ad"), "E-posta": val("f-mail"),
      "Telefon": val("f-tel"), "Personel sayısı": val("f-per"),
      "Hizmet konusu": val("f-konu"), "Mesaj": val("f-mesaj")
    };
    if (!d["Ad soyad"] || !d["E-posta"]) return say(btn, "Lütfen ad soyad ve e-posta alanlarını doldurun.", "#b4232a");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d["E-posta"])) return say(btn, "E-posta adresi geçerli görünmüyor.", "#b4232a");
    if (kvkk && !kvkk.checked) return say(btn, "Devam etmek için KVKK onayını işaretleyin.", "#b4232a");

    var konu = "Durum analizi talebi — " + (d["Şirket"] || d["Ad soyad"]);
    var key = window.__W3F_KEY;

    if (!key || key.indexOf("BURAYA") === 0) {
      var govde = Object.keys(d).map(function (k) { return k + ": " + d[k]; }).join("\n");
      say(btn, "E-posta uygulamanız açılıyor — mesajı göndermeniz yeterli.", "#48566d");
      window.location.href = "mailto:" + ALICI + "?subject=" + encodeURIComponent(konu) +
                             "&body=" + encodeURIComponent(govde);
      return;
    }

    busy = true; say(btn, "Gönderiliyor…", "#48566d");
    var payload = { access_key: key, subject: konu, from_name: "Tech Yönetim web sitesi", replyto: d["E-posta"] };
    for (var k in d) payload[k] = d[k];

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .then(function (r) {
        busy = false;
        if (!r || !r.success) throw new Error("hata");
        say(btn, "Talebiniz alındı. İki iş günü içinde dönüş yapacağız.", "#1e7a4a");
        ["f-sirket","f-ad","f-mail","f-tel","f-mesaj"].forEach(function (id) {
          var e = document.getElementById(id); if (e) e.value = "";
        });
        if (kvkk) kvkk.checked = false;
      })
      .catch(function () {
        busy = false;
        say(btn, "Gönderilemedi. Lütfen " + ALICI + " adresine yazın veya " + TEL + " numarasını arayın.", "#b4232a");
      });
  }, true);
})();

/* =================================================================
   ZİNCİR UYUM TARAMASI — ortak tanımlar (araç ve iletişim formu birlikte kullanır).
   Cevaplar tarayıcıdan çıkmaz; localStorage/sessionStorage kullanılmaz.
   Görüşme talebinde cevaplar /iletisim/#zut=… çapasıyla taşınır; çapa sunucuya gönderilmez.
   Puan gösterilmez: aralık durumu uygulama cevaplarından, genel hüküm aralık durumlarından çıkar.
   ================================================================= */
var ZT_ARALIK = [
  { no: "1", from: "İş modeli", to: "Onaylı proje", ad: "Proje ve iş modeli" },
  { no: "2", from: "Onaylı proje", to: "Müşteri sözleşmesi", ad: "Sözleşme ve proje" },
  { no: "3", from: "Müşteri sözleşmesi", to: "Fatura", ad: "Fatura ve sözleşme" },
  { no: "4", from: "Fatura", to: "Muhasebe kaydı", ad: "Kayıt ve fatura" },
  { no: "5", from: "Muhasebe kaydı", to: "İstisna beyanı", ad: "İstisna hesabı" }
];

var ZT_SORULAR = [
  { id: "olcek", k: "o", tip: "tek", kisa: "Teknoparktaki personel", baslik: "Teknoparktaki şirketinizde kaç kişi çalışıyor?", secenek: [
    { v: "mikro", t: "10'dan az" }, { v: "kucuk", t: "10 – 24" }, { v: "orta", t: "25 – 99" }, { v: "buyuk", t: "100 ve üzeri" } ] },
  { id: "proje", k: "p", tip: "tek", kisa: "Aktif proje sayısı", baslik: "Kaç aktif projeniz var?", secenek: [
    { v: "p1", t: "1 proje" },
    { v: "p2", t: "2 – 3 proje", p: { 4: 1 }, n: { 4: "Birden fazla projede ortak giderlerin projelere dağıtılması gerekir." } },
    { v: "p4", t: "4 – 9 proje", p: { 4: 2, 1: 1 }, n: { 4: "Proje sayısı arttıkça ortak gider dağıtımı ve proje ayrımı zorlaşır.", 1: "Çok projede satılan işin hangi projeye ait olduğu daha sık sorulur." } },
    { v: "p10", t: "10 ve üzeri", p: { 4: 3, 1: 1 }, n: { 4: "Proje sayısı arttıkça ortak gider dağıtımı ve proje ayrımı zorlaşır.", 1: "Çok projede satılan işin hangi projeye ait olduğu daha sık sorulur." } } ] },
  { id: "gelir", k: "g", tip: "coklu", kisa: "Gelir yolları", baslik: "Geliriniz hangi yollarla geliyor?", ipucu: "Birden fazla seçebilirsiniz.", secenek: [
    { v: "ozel", t: "Müşteriye özel yazılım geliştirme", p: { 2: 1 }, n: { 2: "Müşteriye özel işlerde her sözleşmenin bir projeye bağlanması gerekir." } },
    { v: "lisans", t: "Lisans satışı" },
    { v: "saas", t: "Abonelik (SaaS)", p: { 1: 2, 5: 1 }, n: { 1: "Abonelik geliri proje kapandıktan sonra da sürer; hangi projeye ait olduğu belirsizleşebilir.", 5: "Abonelik içindeki üçüncü taraf bulut maliyetinin istisna hesabında ayrıştırılması gerekir." } },
    { v: "paket", t: "Donanımla birlikte paket satış", p: { 3: 2, 5: 1 }, n: { 3: "Paket satışta donanım, yazılım ve hizmet bedelinin ayrıştırılması gerekir.", 5: "Donanım bedeli istisna kapsamı dışında kalabilir." } },
    { v: "saha", t: "Kurulum, bakım ve destek hizmeti", p: { 2: 2, 5: 1 }, n: { 2: "Müşteri sahasında yapılan işler, bölgede yürütülen faaliyet şartıyla birlikte değerlendirilir.", 5: "Bölge dışında yapılan iş istisna hesabında ayrıca ele alınır." } },
    { v: "yurtdisi", t: "Yurt dışı müşteri ya da grup şirketi", p: { 2: 2, 3: 1 }, n: { 2: "Yurt dışı ve grup içi işlerde fikri mülkiyet ve sözleşmenin tarafı belirleyicidir.", 3: "Grup içi faturaların bedeli ve dayanağı ayrıca sorgulanır." } } ] },
  { id: "sozlesme", k: "s", tip: "ters", kisa: "Sözleşmelerde açıkça yazanlar", baslik: "Müşteri sözleşmeleriniz hangilerini açıkça yazıyor?", ipucu: "Birden fazla seçebilirsiniz.", secenek: [
    { v: "proje", t: "İşin hangi projeye ait olduğu", eksik: { 2: 2 }, n: { 2: "Sözleşmeler işin hangi projeye ait olduğunu yazmıyor." } },
    { v: "yer", t: "İşin yapılacağı yer", eksik: { 2: 2 }, n: { 2: "Sözleşmeler işin nerede yapılacağını yazmıyor." } },
    { v: "fm", t: "Fikri mülkiyetin kimde kalacağı", eksik: { 2: 1 }, n: { 2: "Sözleşmeler fikri mülkiyetin kimde kalacağını yazmıyor." } },
    { v: "bedel", t: "Bedelin kalemlere ayrılması", eksik: { 3: 2 }, n: { 3: "Sözleşmelerde bedel kalemlere ayrılmıyor." } },
    { v: "hicbiri", t: "Hiçbiri", tekil: true } ] },
  { id: "takip", k: "t", tip: "tek", kisa: "Projelerin muhasebede izlenmesi", baslik: "Projeler muhasebede nasıl izleniyor?", secenek: [
    { v: "ayri", t: "Her projenin geliri ve gideri ayrı (proje kodu ya da masraf merkezi)" },
    { v: "gelir", t: "Yalnız satış faturaları projeye bağlanıyor", p: { 4: 2 }, n: { 4: "Giderler projelere bağlanmıyor; proje kazancı eksik izleniyor." } },
    { v: "yilsonu", t: "Yıl sonunda bir tabloyla ayrılıyor", p: { 4: 3, 5: 1 }, n: { 4: "Proje ayrımı yıl sonunda tabloyla yapılıyor; kayıtla desteklenmiyor.", 5: "İstisna hesabının dayanağı yıl içi kayıtlarda görünmüyor." } },
    { v: "yok", t: "Ayrı izlenmiyor", p: { 4: 4, 5: 2 }, n: { 4: "Projeler muhasebede ayrı izlenmiyor; proje kazancı tahminle hesaplanıyor.", 5: "İstisna hesabının proje bazında dayanağı yok." } } ] },
  { id: "dagitim", k: "d", tip: "tek", kisa: "Ortak gider dağıtımı", baslik: "Ortak giderler projelere nasıl dağıtılıyor?", secenek: [
    { v: "anahtar", t: "Yazılı bir anahtarla, her dönem aynı biçimde" },
    { v: "degisken", t: "Her dönem farklı bir yöntemle", p: { 4: 3 }, n: { 4: "Ortak gider dağıtımı dönemden döneme değişiyor." } },
    { v: "yok", t: "Dağıtılmıyor", p: { 4: 3, 5: 1 }, n: { 4: "Ortak giderler projelere ve istisna dışı faaliyetlere dağıtılmıyor.", 5: "Dağıtılmayan gider istisna kazancını olduğundan farklı gösterir." } },
    { v: "bilinmiyor", t: "Bilmiyorum", p: { 4: 2 }, n: { 4: "Ortak gider dağıtımının nasıl yapıldığı bilinmiyor." } } ] },
  { id: "sure", k: "r", tip: "tek", kisa: "Faturaların proje süresiyle karşılaştırılması", baslik: "İstisna hesabına giren faturalar proje süresiyle karşılaştırılıyor mu?", secenek: [
    { v: "her", t: "Her fatura proje başlangıç ve bitiş tarihleriyle kontrol ediliyor" },
    { v: "yilsonu", t: "Yıl sonunda toplu olarak bakılıyor", p: { 5: 2 }, n: { 5: "Faturaların proje süresiyle ilişkisine yalnız yıl sonunda bakılıyor." } },
    { v: "hayir", t: "Kontrol edilmiyor", p: { 5: 4, 3: 1 }, n: { 5: "Faturaların proje süresi içinde kesilip kesilmediği kontrol edilmiyor.", 3: "Proje bitişinden sonra kesilen faturaların hangi işe ait olduğu belirsiz kalabilir." } },
    { v: "bilinmiyor", t: "Bilmiyorum", p: { 5: 3 }, n: { 5: "Faturaların proje süresiyle karşılaştırılıp karşılaştırılmadığı bilinmiyor." } } ] },
  { id: "olay", k: "y", tip: "coklu", kisa: "Son 12 ayda yaşananlar", baslik: "Son 12 ayda hangileri yaşandı?", ipucu: "Birden fazla seçebilirsiniz.", secenek: [
    { v: "belge", t: "Proje dönem raporu ya da puantaj gecikti, eksik kaldı", p: { 5: 2 }, n: { 5: "Proje belgeleri gecikiyor ya da eksik kalıyor." } },
    { v: "personel", t: "Portaldaki personel listesi ile bordro farklı çıktı", p: { 5: 2 }, n: { 5: "Portaldaki personel listesi ile bordro arasında fark çıktı." } },
    { v: "fatura", t: "Bir faturanın hangi projeye ait olduğu soruldu", p: { 4: 2, 1: 1 }, n: { 4: "Faturaların hangi projeye ait olduğu sorgulandı.", 1: "Satılan işle proje arasındaki bağ sorgulandı." } },
    { v: "gider", t: "Ortak gider dağıtımı düzeltildi", p: { 4: 2 }, n: { 4: "Ortak gider dağıtımı sonradan düzeltildi." } },
    { v: "istisna", t: "İstisna hesabı yeniden yapıldı", p: { 5: 3 }, n: { 5: "İstisna hesabı yeniden yapıldı." } },
    { v: "saha", t: "Müşteri sahasında yapılan iş sorgulandı", p: { 2: 3 }, n: { 2: "Müşteri sahasında yapılan iş sorgulandı." } },
    { v: "hicbiri", t: "Hiçbiri", tekil: true } ] }
];

/* Yapı soruları (ölçek, proje sayısı, gelir yolu) nedenlere girer ama bir aralığın durumunu tek başına değiştirmez. */
var ZT_YAPI = { olcek: true, proje: true, gelir: true };
function ztVar(a, v) { return Array.isArray(a) && a.indexOf(v) >= 0; }
function ztYok(a, v) { return Array.isArray(a) && (a.indexOf("hicbiri") >= 0 || a.indexOf(v) < 0); }
var ZT_EK = [
  { kosul: function (c) { return ztVar(c.gelir, "saha") && ztYok(c.sozlesme, "yer"); }, p: { 2: 1 }, n: { 2: "Kurulum ve destek işi yapılıyor, ama sözleşmeler işin yerini yazmıyor." } },
  { kosul: function (c) { return ztVar(c.gelir, "yurtdisi") && ztYok(c.sozlesme, "fm"); }, p: { 2: 2 }, n: { 2: "Yurt dışı ya da grup içi iş var, ama sözleşmeler fikri mülkiyeti yazmıyor." } },
  { kosul: function (c) { return ztVar(c.gelir, "paket") && ztYok(c.sozlesme, "bedel"); }, p: { 3: 2 }, n: { 3: "Paket satış var, ama sözleşmelerde bedel kalemlere ayrılmıyor." } }
];

function ztDegerlendir(c) {
  var puan = {}, uyg = {}, neden = {};
  ZT_ARALIK.forEach(function (g) { puan[g.no] = 0; uyg[g.no] = 0; neden[g.no] = []; });
  function ekle(p, n, uygulama) {
    for (var g in p || {}) {
      puan[g] += p[g];
      if (uygulama) uyg[g] += p[g];
      if (n && n[g] && neden[g].indexOf(n[g]) < 0) neden[g].push(n[g]);
    }
  }
  ZT_SORULAR.forEach(function (q) {
    var a = c[q.id], uygulama = !ZT_YAPI[q.id];
    if (a == null) return;
    q.secenek.forEach(function (o) {
      if (o.tekil) return;
      if (q.tip === "tek" && o.v === a) ekle(o.p, o.n, uygulama);
      if (q.tip === "coklu" && ztVar(a, o.v)) ekle(o.p, o.n, uygulama);
      if (q.tip === "ters" && ztYok(a, o.v)) ekle(o.eksik, o.n, uygulama);
    });
  });
  ZT_EK.forEach(function (b) { if (b.kosul(c)) ekle(b.p, b.n, true); });
  var durum = {}, nK = 0, nD = 0, yapi = 0;
  ZT_ARALIK.forEach(function (g) {
    var u = uyg[g.no];
    durum[g.no] = u === 0 ? "iyi" : u <= 2 ? "dikkat" : "kopuk";
    if (durum[g.no] === "kopuk") nK++; else if (durum[g.no] === "dikkat") nD++;
    yapi += puan[g.no] - u;
  });
  var agirlik = 2 * nK + nD;
  var isaretli = ZT_ARALIK.filter(function (g) { return uyg[g.no] > 0; }).sort(function (x, y) {
    return (uyg[y.no] - uyg[x.no]) || (puan[y.no] - puan[x.no]) || (x.no - y.no);
  });
  return {
    puan: puan, uyg: uyg, neden: neden, durum: durum, nK: nK, nD: nD, nI: ZT_ARALIK.length - nK - nD, yapi: yapi,
    bant: agirlik >= 4 ? "kopuk" : agirlik >= 1 ? "dikkat" : "iyi",
    isaretli: isaretli, oncelik: isaretli.slice(0, 3).map(function (g) { return g.no; })
  };
}

var ZT_BANT = {
  iyi: { etiket: "Kopukluk işareti yok", baslik: "Projeniz, sözleşmeniz ve faturanız büyük ölçüde aynı şeyi söylüyor",
    ozet: "Cevaplarınızda zinciri koparan bir işaret görmedik. Bu düzenin yıl boyunca korunması, yıl sonundaki hesap kadar önemlidir." },
  dikkat: { etiket: "Bazı aralıklar dikkat istiyor", baslik: "Zincirin bazı aralıklarında kopukluk olabilir",
    ozet: "Hangi aralıklar olduğunu ve nedenini aşağıda görebilirsiniz. Bu aralıklara kurumlar vergisi beyanından önce bakılmasında yarar var." },
  kopuk: { etiket: "Birden fazla aralıkta sorun", baslik: "Zincirin birden fazla aralığında kopukluk görünüyor",
    ozet: "Bu tablo, istisna hesabının dayanağını incelemede göstermeyi zorlaştırır. Kurumlar vergisi beyanından önce bakılmasını öneririz." }
};
var ZT_DURUM = { iyi: "İşaret yok", dikkat: "Dikkat", kopuk: "Kopukluk" };
var ZT_ADIM = {
  iyi: { h: "İstisna uyumu ve risk takibi", p: "Zinciriniz düzenli görünüyor. Bu düzeni yıl içi kayıt kontrolü ve yükümlülük takvimiyle sürekli izleyebiliriz.",
    link: ["/hizmetler/istisna-uyumu/", "Hizmetin kapsamı"] },
  dikkat: { h: "Verim ve Uyum Taraması", p: "Mevcut uygulamanızın bir kesitini alırız: sözleşme ve faturaları proje ve istisna hesabıyla eşler, kopukluğun nerede olduğunu öncelik sırasıyla gösteririz.",
    link: ["/teknoparktaki-sirketler/", "Taramanın kapsamı"] },
  kopuk: { h: "Beyan öncesi Verim ve Uyum Taraması", p: "Kopukluk birden fazla aralıkta görünüyor. Taramanın kurumlar vergisi beyanından önce yapılmasını öneririz; bulgular mali müşavirinizle birlikte ele alınır.",
    link: ["/teknoparktaki-sirketler/", "Taramanın kapsamı"] }
};
var ZT_MIKRO = { h: "Kendi ekibinizle izleyin", p: "On kişinin altındaki yapılarda zincir genellikle kısadır; işaretli aralıkları kendi ekibiniz ve mali müşavirinizle izlemeniz yeterli olabilir. Çalışma modelimiz sürekli yürütülen programlar üzerine kurulu; ekibiniz büyüdüğünde yeniden bakalım." };

function ztDolu(a) { return a != null && (!Array.isArray(a) || a.length > 0); }
function ztTamam(c) { return ZT_SORULAR.every(function (q) { return ztDolu(c[q.id]); }); }
function ztKod(c) {
  return ZT_SORULAR.filter(function (q) { return ztDolu(c[q.id]); })
    .map(function (q) { return q.k + ":" + (Array.isArray(c[q.id]) ? c[q.id].join(".") : c[q.id]); }).join(",");
}
function ztCoz(s) {
  var c = {};
  s.split(",").forEach(function (parca) {
    var kv = parca.split(":"), q = ZT_SORULAR.filter(function (x) { return x.k === kv[0]; })[0];
    if (!q || !kv[1]) return;
    var gecerli = q.secenek.map(function (o) { return o.v; });
    if (q.tip === "tek") { if (gecerli.indexOf(kv[1]) >= 0) c[q.id] = kv[1]; return; }
    var d = kv[1].split(".").filter(function (v) { return gecerli.indexOf(v) >= 0; });
    if (d.length) c[q.id] = d;
  });
  return c;
}
function ztCevapMetni(q, a) {
  var et = function (v) { return q.secenek.filter(function (o) { return o.v === v; })[0].t; };
  return Array.isArray(a) ? a.map(et).join("; ") : et(a);
}

/* ZİNCİR UYUM TARAMASI — araç */
(function () {
  var kart = document.getElementById("zt-kart");
  if (!kart) return;
  var IS = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2 6.5 5 9l5-6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NOT_ILK = document.getElementById("zt-zincir-not").textContent;
  var adim = 0, c = {}, bitti = false, zamanlayici = null;
  function $(id) { return document.getElementById(id); }
  function odakla(el) { if (el) try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }

  function soruCiz(gecis) {
    var etkin = document.activeElement, odakIcerde = kart.contains(etkin);
    var odakV = odakIcerde && etkin.getAttribute ? (etkin.getAttribute("data-v") || etkin.getAttribute("data-eylem")) : null;
    var q = ZT_SORULAR[adim], n = ZT_SORULAR.length, a = c[q.id], coklu = q.tip !== "tek";
    var secili = function (v) { return coklu ? ztVar(a, v) : a === v; };
    var son = adim === n - 1, ilerle = ztDolu(a);
    kart.innerHTML = '<div class="' + (gecis ? "zt-gecis" : "") + '">' +
      '<div class="zt-ilerleme"><span>Soru ' + (adim + 1) + ' / ' + n + '</span><div class="zt-cubuk"><i style="width:' + Math.max(4, adim / n * 100) + '%"></i></div></div>' +
      '<h4 class="zt-soru" id="zt-soru" tabindex="-1">' + q.baslik + '</h4>' +
      (q.ipucu ? '<p class="zt-ipucu">' + q.ipucu + '</p>' : '') +
      '<div class="zt-secenekler" role="' + (coklu ? "group" : "radiogroup") + '" aria-labelledby="zt-soru">' +
      q.secenek.map(function (o) {
        return '<button type="button" class="zt-sec' + (coklu ? " coklu" : "") + '" data-v="' + o.v + '" role="' + (coklu ? "checkbox" : "radio") +
          '" aria-checked="' + secili(o.v) + '"><span class="zt-isaret">' + IS + '</span><span>' + o.t + '</span></button>';
      }).join("") + '</div>' +
      '<div class="zt-alt-satir">' +
      (adim > 0 ? '<button type="button" class="zt-metin-btn" data-eylem="geri">← Geri</button>' : '<span></span>') +
      (coklu || ilerle ? '<button type="button" class="btn btn-p" data-eylem="ileri"' + (ilerle ? '' : ' disabled') + '>' + (son ? "Sonucu gör" : "Devam") + ' →</button>' : '') +
      '</div></div>';
    if (!odakIcerde) return;
    if (gecis) odakla($("zt-soru"));
    else if (odakV) odakla(kart.querySelector('[data-v="' + odakV + '"], [data-eylem="' + odakV + '"]'));
  }

  function sec(q, v) {
    if (q.tip === "tek") {
      c[q.id] = v;
      soruCiz(false);
      clearTimeout(zamanlayici);
      zamanlayici = setTimeout(ileri, 260);
      return;
    }
    var a = (c[q.id] || []).slice();
    if (v === "hicbiri") a = ztVar(a, v) ? [] : [v];
    else {
      a = a.filter(function (x) { return x !== "hicbiri"; });
      a = ztVar(a, v) ? a.filter(function (x) { return x !== v; }) : a.concat(v);
    }
    c[q.id] = a;
    soruCiz(false);
  }

  function ileri() {
    clearTimeout(zamanlayici);
    if (!ztDolu(c[ZT_SORULAR[adim].id])) return;
    if (adim < ZT_SORULAR.length - 1) { adim++; soruCiz(true); }
    else { bitti = true; sonucCiz(); }
  }

  function zinciriSifirla() {
    document.querySelectorAll(".zt-aralik[data-g]").forEach(function (li) {
      li.className = "zt-aralik";
      var s = li.querySelector(".zt-durum"); s.className = "zt-durum"; s.textContent = "";
    });
    $("zt-zincir-not").textContent = NOT_ILK;
    ZT_ARALIK.forEach(function (g) { var k = $("zt-k" + g.no); if (k) k.classList.remove("oncelikli"); });
  }

  function sonucCiz() {
    var odakIcerde = kart.contains(document.activeElement);
    var r = ztDegerlendir(c), B = ZT_BANT[r.bant], mikro = c.olcek === "mikro", kod = ztKod(c);
    var sayac = [["kopuk", r.nK, "kopukluk"], ["dikkat", r.nD, "dikkat"], ["iyi", r.nI, "işaret yok"]]
      .filter(function (x) { return x[1] > 0; })
      .map(function (x) { return '<li class="' + x[0] + '">' + x[1] + ' aralıkta ' + x[2] + '</li>'; }).join("");
    var not = r.yapi >= 5 && r.bant !== "kopuk"
      ? '<p class="zt-not">Proje sayınız ve gelir yollarınız zinciri uzatıyor. Bu yapıda düzenin yıl boyunca korunması daha çok emek ister; kontrolü yıl sonuna bırakmamak önemli.</p>' : '';
    kart.innerHTML = '<div class="zt-sonuc zt-gecis">' +
      '<span class="zt-hukum ' + r.bant + '">' + B.etiket + '</span>' +
      '<h4 id="zt-sonuc-baslik" tabindex="-1">' + B.baslik + '</h4><p>' + B.ozet + '</p>' +
      '<ul class="zt-sayac" aria-label="Aralıkların durumu">' + sayac + '</ul>' + not +
      '<div class="zt-eylem">' +
        '<a class="btn btn-p" href="/iletisim/#zut=' + kod + '">Bu sonuçla görüşme talep edin →</a>' +
        '<button type="button" class="btn btn-s" data-eylem="kopyala">Sonucu kopyala</button>' +
        '<button type="button" class="zt-metin-btn" data-eylem="bastan">Yeniden başla</button>' +
      '</div>' +
      '<p class="zt-mini" id="zt-mesaj" hidden></p>' +
      '<textarea class="zt-kopya" id="zt-kopya" readonly hidden aria-label="Sonuç metni"></textarea>' +
      '<p class="zt-mini">Cevaplarınız iletişim formundaki mesaj alanına aktarılır; formu siz göndermedikçe hiçbir yere iletilmez.</p>' +
      '</div>';

    document.querySelectorAll(".zt-aralik[data-g]").forEach(function (li) {
      var d = r.durum[li.getAttribute("data-g")], s = li.querySelector(".zt-durum");
      li.className = "zt-aralik " + d; s.className = "zt-durum " + d; s.textContent = ZT_DURUM[d];
    });
    $("zt-zincir-not").textContent = "Durumlar cevaplarınıza göre işaretlendi; belge incelemesinin yerine geçmez.";

    $("zt-neden").innerHTML = r.isaretli.length ? r.isaretli.map(function (g) {
      var d = r.durum[g.no];
      return '<div class="zt-neden-oge ' + d + '"><h3>' + g.no + ' · ' + g.from + ' → ' + g.to + ': ' + ZT_DURUM[d] + '</h3><ul>' +
        r.neden[g.no].map(function (w) { return '<li>' + w + '</li>'; }).join("") + '</ul></div>';
    }).join("") : '<p>Cevaplarınızda zinciri koparan bir işaret görmedik.</p>';

    var A = mikro ? ZT_MIKRO : ZT_ADIM[r.bant];
    var onc = r.oncelik.length ? '<p>Öncelikli kontroller aşağıdaki kartlarda işaretli: ' +
      r.oncelik.map(function (no) { return '<a href="#zt-k' + no + '">' + no + ' · ' + ZT_ARALIK[no - 1].ad + '</a>'; }).join(", ") + '.</p>' : '';
    $("zt-adim").innerHTML = '<span class="pill">Size uygun ilk adım</span><h3>' + A.h + '</h3><p>' + A.p + '</p>' + onc +
      '<div class="seg-cta">' +
        '<a class="btn ' + (mikro ? "btn-g" : "btn-a") + '" href="/iletisim/#zut=' + kod + '">Durum analizi talep edin</a>' +
        (A.link ? '<a class="btn btn-g" href="' + A.link[0] + '">' + A.link[1] + '</a>' : '') +
      '</div>' +
      '<p class="zt-uyari">Bu sonuç yalnız cevaplarınıza dayanan bir ön değerlendirmedir; belge incelemesinin yerine geçmez ve vergisel sonuç doğurmaz.</p>';
    $("zt-ayrinti").hidden = false;
    ZT_ARALIK.forEach(function (g) { var k = $("zt-k" + g.no); if (k) k.classList.toggle("oncelikli", r.oncelik.indexOf(g.no) >= 0); });

    var ust = kart.getBoundingClientRect().top;
    if (ust < 80) window.scrollBy({ top: ust - 96, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (odakIcerde) odakla($("zt-sonuc-baslik"));
  }

  function kopyala() {
    var r = ztDegerlendir(c), mesaj = $("zt-mesaj"), kutu = $("zt-kopya");
    var satir = ["Zincir uyum taraması sonucu (" + new Date().toLocaleDateString("tr-TR") + ")", ZT_BANT[r.bant].etiket, "", "Zincirde durum:"];
    ZT_ARALIK.forEach(function (g) { satir.push(g.no + " · " + g.from + " → " + g.to + ": " + ZT_DURUM[r.durum[g.no]]); });
    if (r.oncelik.length) satir.push("", "Öncelikli kontroller: " + r.oncelik.map(function (no) { return ZT_ARALIK[no - 1].ad; }).join(", "));
    satir.push("", "Önerilen ilk adım: " + (c.olcek === "mikro" ? ZT_MIKRO.h : ZT_ADIM[r.bant].h), "",
      "Bu sonuç yalnız cevaplara dayanan bir ön değerlendirmedir; vergisel sonuç doğurmaz.", "https://techyonetim.com/zincir-uyum-taramasi/");
    var metin = satir.join("\n");
    var yedek = function () {
      kutu.value = metin; kutu.hidden = false; kutu.focus(); kutu.select();
      mesaj.textContent = "Otomatik kopyalama açılmadı. Metin seçili; kopyalayıp kendi dosyanıza yapıştırabilirsiniz."; mesaj.hidden = false;
    };
    try {
      navigator.clipboard.writeText(metin).then(function () { kutu.hidden = true; mesaj.textContent = "Sonuç panoya kopyalandı."; mesaj.hidden = false; }, yedek);
    } catch (e) { yedek(); }
  }

  kart.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-v], [data-eylem]") : null;
    if (!b || b.disabled) return;
    var eylem = b.getAttribute("data-eylem");
    if (b.hasAttribute("data-v") && !bitti) return sec(ZT_SORULAR[adim], b.getAttribute("data-v"));
    if (eylem === "ileri") return ileri();
    if (eylem === "geri") { clearTimeout(zamanlayici); adim--; return soruCiz(true); }
    if (eylem === "kopyala") return kopyala();
    if (eylem === "bastan") {
      adim = 0; c = {}; bitti = false;
      $("zt-ayrinti").hidden = true; zinciriSifirla(); soruCiz(true);
      odakla($("zt-soru"));
    }
  });
  soruCiz(false);
})();

/* Zincir uyum taramasından gelindiyse: sonucu ve cevapları mesaj alanına yaz, çapayı adres çubuğundan sil.
   Çapa (#) sunucuya gönderilmez; veri yalnızca ziyaretçi formu gönderirse bize ulaşır. */
(function () {
  var m = /^#zut=([a-z0-9:,.]+)$/.exec(location.hash);
  var mesaj = document.getElementById("f-mesaj");
  if (!m || !mesaj) return;
  if (window.history && history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  var c = ztCoz(m[1]);
  if (!ztTamam(c)) return;
  var r = ztDegerlendir(c);
  var satir = ["Zincir uyum taraması sonucum: " + ZT_BANT[r.bant].etiket + ".", ""];
  ZT_ARALIK.forEach(function (g) { satir.push(g.no + " · " + g.ad + ": " + ZT_DURUM[r.durum[g.no]]); });
  satir.push("", "Cevaplarım:");
  ZT_SORULAR.forEach(function (q) { satir.push("- " + q.kisa + ": " + ztCevapMetni(q, c[q.id])); });
  if (!mesaj.value) mesaj.value = satir.join("\n") + "\n\n";
  var secim = function (id, metin) {
    var el = document.getElementById(id);
    if (el) for (var i = 0; i < el.options.length; i++) if (el.options[i].text === metin) { el.selectedIndex = i; break; }
  };
  secim("f-per", ztCevapMetni(ZT_SORULAR[0], c.olcek));
  secim("f-konu", "İstisna uyumu ve risk takibi");
  var not = document.createElement("p");
  not.id = "zut-not";
  not.textContent = "Zincir uyum taramasındaki sonucunuz ve cevaplarınız mesaj alanına eklendi. Göndermeden önce düzenleyebilir ya da silebilirsiniz; formu siz göndermedikçe hiçbir yere iletilmez.";
  not.style.cssText = "margin: 0 0 16px; font-size: 13.5px; line-height: 1.55; color: var(--tan); background: var(--tan-soft); border-radius: 12px; padding: 12px 14px;";
  var alanlar = document.querySelector('[data-r="fields"]');
  if (alanlar) alanlar.parentNode.insertBefore(not, alanlar);
})();

/* =================================================================
   ANA SAYFA · ZİNCİR TARAMASI SAHNESİ — örnek senaryo döngüsü.
   Yalnız görseldir: veri toplamaz, saklamaz, dışarı istek atmaz.
   Bölüm ekranda değilse ya da sekme gizliyse durur; hareket azaltıldıysa özet sabit kalır.
   ================================================================= */
(function () {
  var kok = document.getElementById("zt-sahne");
  if (!kok) return;
  var sahne = kok.querySelector(".zs-sahne"), svg = document.getElementById("zs-hat"), dugum = document.getElementById("zs-dugum"),
      alt = document.getElementById("zs-alt"), dosya = document.getElementById("zs-dosya"), alanlar = document.getElementById("zs-alanlar"),
      kart = document.getElementById("zs-kart"), kartB = document.getElementById("zs-kart-b"), kartM = document.getElementById("zs-kart-m");
  var satirlar = [].slice.call(kok.querySelectorAll(".zs-satir"));
  var NS = "http://www.w3.org/2000/svg";
  var DURUM = { iyi: "İşaret yok", dikkat: "Dikkat", kopuk: "Kopukluk" };
  var SAHNELER = [
    { g: 1, d: "iyi", from: "İş modeli", to: "onaylı proje", dosya: "portal_proje_kayitlari.pdf",
      alan: [["Satılan iş", "Kurumsal yazılım lisansı"], ["Onaylı proje", "Kapsamında"]],
      m: "Satılan iş, onaylı projenin tanımıyla örtüşüyor.", alt: "Satılan iş onaylı projenin kapsamında." },
    { g: 2, d: "dikkat", from: "Onaylı proje", to: "müşteri sözleşmesi", dosya: "musteri_sozlesmesi.pdf",
      alan: [["Bağlı proje", "Yazılı"], ["İşin yapılacağı yer", "Yazılı değil"]],
      m: "Sözleşme işin nerede yapılacağını yazmıyor.", alt: "Sözleşmede eksik bir hüküm var: kopukluk değil, dikkat." },
    { g: 3, d: "kopuk", from: "Müşteri sözleşmesi", to: "fatura", dosya: "satis_faturasi.pdf",
      alan: [["Fatura tarihi", "Proje bitişinden sonra"], ["Bedel", "Tek kalem, ayrıştırılmamış"]],
      m: "Fatura proje süresinin dışında kesilmiş.", alt: "Fatura, sözleşme ve proje süresiyle örtüşmüyor." },
    { g: 4, d: "iyi", from: "Fatura", to: "muhasebe kaydı", dosya: "muavin_proje_kodlari.xlsx",
      alan: [["Proje kodu", "Gelir ve giderde var"], ["Dağıtım anahtarı", "Yazılı, her dönem aynı"]],
      m: "Fatura muhasebede doğru projeye kaydedilmiş.", alt: "Kayıt ile fatura birbirini doğruluyor." },
    { g: 5, d: "dikkat", from: "Muhasebe kaydı", to: "istisna beyanı", dosya: "istisna_hesap_tablosu.xlsx",
      alan: [["Kapsam dışı gelir", "Ayrıştırılmış"], ["Dönem raporları", "Biri gecikmiş"]],
      m: "Gecikmiş dönem raporu hesabın dayanağını zayıflatıyor.", alt: "İstisna hesabının dayanağında bir eksik var." },
    { ozet: true, dosya: "tarama_ozeti", alan: [["Kopukluk", "1 aralık"], ["Dikkat", "2 aralık"]],
      b: "Tarama tamamlandı", m: "Öncelikli kontrol: Fatura ve sözleşme.", alt: "Önce kopuk aralığı, sonra dikkat gerektirenleri ele alın." }
  ];
  var yollar = [], etkin = null, nokta = null, sira = 0, zaman = null, bekleyen = null, gorunur = false, basladi = false, aktifG = -1;
  var hareketsiz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ciz() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    etkin = null; nokta = null;
    if (getComputedStyle(svg).display === "none") return;
    var k = sahne.getBoundingClientRect(), d = dugum.getBoundingClientRect();
    if (!k.width) return;
    var x1 = d.right - k.left + 10, y1 = d.top + d.height / 2 - k.top;
    svg.setAttribute("viewBox", "0 0 " + k.width + " " + k.height);
    yollar = satirlar.map(function (s) {
      var r = s.getBoundingClientRect(), x2 = r.left - k.left - (s.classList.contains("zs-on") ? 10 : 0), y2 = r.top + r.height / 2 - k.top;
      var mx = Math.round(x1 + (x2 - x1) * 0.45);
      var yol = "M" + x1 + " " + y1 + " H" + mx + " V" + y2 + " H" + (x2 - 2);
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", yol); svg.appendChild(p);
      return yol;
    });
    etkin = document.createElementNS(NS, "path"); etkin.setAttribute("class", "zs-etkin"); etkin.style.opacity = "0"; svg.appendChild(etkin);
    if (aktifG >= 0) yolAc(aktifG, etkin.getAttribute("data-durum") || "tara", true);
  }

  function yolAc(i, durum, aniden) {
    if (!etkin || !yollar[i]) return;
    etkin.setAttribute("d", yollar[i]); etkin.setAttribute("data-durum", durum); etkin.style.opacity = "1";
    var uzunluk = etkin.getTotalLength();
    etkin.style.strokeDasharray = uzunluk; etkin.style.transition = "none"; etkin.style.strokeDashoffset = aniden ? 0 : uzunluk;
    etkin.getBoundingClientRect();
    etkin.style.transition = ""; etkin.style.strokeDashoffset = 0;
    if (nokta) nokta.remove();
    if (!aniden && durum === "tara") {
      nokta = document.createElementNS(NS, "circle"); nokta.setAttribute("r", "4"); nokta.setAttribute("fill", "#B08D57");
      var hareket = document.createElementNS(NS, "animateMotion");
      hareket.setAttribute("dur", "1.1s"); hareket.setAttribute("repeatCount", "indefinite"); hareket.setAttribute("path", yollar[i]);
      nokta.appendChild(hareket); svg.appendChild(nokta);
      try { hareket.beginElement(); } catch (e) {}
    }
  }
  function yolKapat() { if (etkin) etkin.style.opacity = "0"; if (nokta) { nokta.remove(); nokta = null; } aktifG = -1; }

  function yumusak(el, fn) { el.classList.add("zs-soluk"); setTimeout(function () { fn(); el.classList.remove("zs-soluk"); }, 180); }
  function metin(el, t) { yumusak(el, function () { el.textContent = t; }); }
  function alanYaz(liste) {
    yumusak(alanlar, function () {
      alanlar.innerHTML = liste.map(function (a) { return "<div><dt>" + a[0] + "</dt><dd>" + a[1] + "</dd></div>"; }).join("");
    });
  }
  function kartYaz(d, b, m) { kart.setAttribute("data-durum", d); kartB.textContent = b; kartM.textContent = m; }
  function sifirla() { satirlar.forEach(function (s) { s.removeAttribute("data-durum"); s.classList.remove("zs-on"); }); yolKapat(); }

  function calisabilir() { return gorunur && !document.hidden; }
  function zamanla(fn, ms) {
    clearTimeout(zaman);
    zaman = setTimeout(function () { if (!calisabilir()) { bekleyen = fn; return; } fn(); }, ms);
  }
  function surdur() { if (calisabilir() && bekleyen) { var f = bekleyen; bekleyen = null; f(); } }

  function oynat() {
    var s = SAHNELER[sira];
    if (s.ozet) {
      satirlar.forEach(function (x) { x.classList.remove("zs-on"); });
      yolKapat(); dugum.setAttribute("data-durum", "ozet");
      metin(alt, s.alt); metin(dosya, s.dosya); alanYaz(s.alan); kartYaz("ozet", s.b, s.m);
      zamanla(function () { sira = 0; sifirla(); zamanla(oynat, 700); }, 4600);
      return;
    }
    var satir = satirlar[s.g - 1];
    satirlar.forEach(function (x) { x.classList.remove("zs-on"); });
    satir.setAttribute("data-durum", "tara"); satir.classList.add("zs-on"); satir.querySelector(".zs-durum").textContent = "Taranıyor";
    aktifG = s.g - 1; dugum.setAttribute("data-durum", "tara");
    metin(alt, s.from + " ile " + s.to + " karşılaştırılıyor."); metin(dosya, s.dosya); alanYaz(s.alan);
    kartYaz("tara", "Taranıyor", s.from + " ile " + s.to + " karşılaştırılıyor.");
    yolAc(aktifG, "tara");
    zamanla(function () {
      satir.setAttribute("data-durum", s.d); satir.querySelector(".zs-durum").textContent = DURUM[s.d];
      dugum.setAttribute("data-durum", s.d);
      if (etkin) etkin.setAttribute("data-durum", s.d);
      if (nokta) { nokta.remove(); nokta = null; }
      metin(alt, s.alt); kartYaz(s.d, DURUM[s.d], s.m);
      zamanla(function () { sira = (sira + 1) % SAHNELER.length; oynat(); }, 2700);
    }, 1500);
  }

  var bekle;
  window.addEventListener("resize", function () { clearTimeout(bekle); bekle = setTimeout(ciz, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ciz);
  ciz();
  if (hareketsiz) return;

  document.addEventListener("visibilitychange", surdur);
  function baslat() { if (basladi) return; basladi = true; sira = 0; sifirla(); zamanla(oynat, 500); }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (kayitlar) {
      gorunur = kayitlar[0].isIntersecting;
      if (gorunur) { if (!basladi) baslat(); else surdur(); }
    }, { threshold: 0.35 }).observe(kok);
  } else { gorunur = true; baslat(); }
})();
