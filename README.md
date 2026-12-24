
# Staj Basvuru Takip Sistemi (BMB315)

BMB315 dersi kapsaminda gelistirilen Staj Basvuru Takip Sistemi, ogrencilerin staj ilanlarini listelemesini, filtreleyip sayfalama yapmasini, basvuru sureclerini durum rozetleriyle takip etmesini ve sisteme kayitli olmayan ozel firma/ilan kayitlarini ekleyebilmesini saglayan tam yigin web uygulamasidir.

## Kullanilan Teknolojiler

- On Yuz: Semantik HTML5, CSS3, Vanilla JavaScript (public/index.html, public/app.js)
- Arka Yuz: Node.js, Express.js (src/server.js, src/routes/)
- Veritabani: MySQL (mysql2 baglanti havuzu, iliskisel tablolar ve Foreign Key kisitlari)
- Kimlik Dogrulama ve Guvenlik: JWT / oturum dogrulama, bcrypt parola hash'leme, rol bazli yetkilendirme, parametreli SQL sorgulari, sunucu tarafi dogrulama, XSS korumasi
- Test ve Araclar: Jest / Supertest, Git, GitHub Actions

## One Cikan Ozellikler

- Kullanici kayit ve giris islemleri ile rol bazli yetkilendirme (user / admin)
- Arama, konum/firma filtreleme ve sayfalama destekli staj ilani listeleme
- Basvuru olusturma, goruntuleme ve durum rozetleriyle (pending, interview, accepted vb.) takip
- Ozel Firma ve Ilan Ekleme (POST /api/internships/custom): Firma adi buyuk/kucuk harf ve bosluk duyarsiz kontrol edilir; yoksa companies tablosuna eklenir, ardindan Foreign Key ve NOT NULL kisitlarina (deadline varsayilani, description, created_by) uygun sekilde internships kaydi olusturulur.

## Kurulum ve Calistirma

1. Depoyu ac veya ZIP paketini cikarip proje dizinine gir:
   cd staj-takip-sistemi
2. Bagimliliklari kur:
   npm.cmd install
3. MySQL veritabanini olustur ve sema/migration dosyasini ice aktar:
   CREATE DATABASE staj_takip_sistemi;
   Ilgili .sql sema/migration dosyasini MySQL uzerinde calistir.
4. Proje kokunde .env dosyasini olustur (gercek sifreleri veya gizli anahtarlari dokumana/ZIP'e ekleme):
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=staj_takip_sistemi
   JWT_SECRET=change_this_secret
5. Uygulamayi baslat:
   node src/server.js
   Tarayicida http://localhost:3000 adresine git.
6. Otomatik testleri calistir:
   npm.cmd test

## Ornek Kullanici Bilgileri

Yerel test/degerlendirme ortaminda kullanabilecegin ornek hesap yapisi (uretim/gercek parolalar paylasilmamistir):

- Standart Kullanici (Ogrenci): ogrenci@example.com / (yerel seed parolasi) - Rol: user
- Yonetici: admin@example.com / (yerel seed parolasi) - Rol: admin

## Ekran Goruntuleri

Gorselleri docs/screenshots/ klasorune kaydedip dosya adlarini dogrula:

1. Giris / Kayit Ekrani: docs/screenshots/01-login.png
2. Ilan Listesi, Arama ve Sayfalama: docs/screenshots/02-internships.png
3. Ilan Detayi / Basvuru Duzenleme: docs/screenshots/03-detail-edit.png
4. Ozel Firma ve Ilan Ekleme (POST /api/internships/custom): docs/screenshots/04-custom-internship.png
5. Basvurular ve Durum Rozetleri: docs/screenshots/05-applications.png

## Yapay Zeka Kullanimi

Bu projenin gelistirme surecinde yapay zeka destegi; /api/internships/custom uc noktasinin tasarlanmasi, Foreign Key ve NOT NULL veritabani hatalarinin ayiklanmasi, on yuz durum rozetleri ile token anahtarinin hizalanmasi, test altyapisi planlamasi ve README.md taslaginin olusturulmasi asamalarinda kullanilmistir. Uretilen kodlar ve yapilandirmalar yerel ortamda incelenip test edilmistir.

## Teslim Notlari

- ZIP dosya adi: OgrenciNo_AdSoyad_BMB315.zip
- Pakette bulunmasi gerekenler: kaynak kod, .git, README.md, veritabani sema/migration dosyalari.
- Pakette kesinlikle bulunmamasi gerekenler: node_modules, .env, derlenmis/cikti dosyalari, buyuk medya dosyalari.