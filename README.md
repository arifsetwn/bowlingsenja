# Bowling Senja

Bowling arcade untuk satu TV dan satu atau dua HP. TV menampilkan Arena Senja dan menjalankan simulasi Three.js dengan Rapier. Server menyimpan ruang, giliran, skor dan posisi pin di memori selama sesi aktif.

[Panduan deploy ke Dokploy](DEPLOY.md) · [PRD](PRD.md)

![Bowling Senja dalam mode Fun](docs/fun.png)

## Bermain

1. Pilih **1 Pemain** atau **2 Pemain** di TV dengan tombol arah dan OK. Pindai QR di TV. Di HP, isi nama jika ingin dan pilih usapan atau ayunan. Latihan bebas tersedia sebelum pertandingan.
2. Untuk satu pemain, tekan **Mulai Solo**. Jika memilih dua pemain, pindai QR yang sama dengan HP kedua. P1 juga bisa memilih **Duel** dari HP. Setelah P2 masuk, P1 menekan **Mulai duel**. Permainan dimulai setelah tiga detik.
3. Setiap pemain menyelesaikan satu frame sebelum pemain berikutnya maju. X menandakan strike, / menandakan spare. Total hanya memasukkan frame yang bonusnya sudah diketahui. Pada frame kelima, strike memberi dua bola tambahan dan spare memberi satu.
4. Tekan **Jeda** untuk mengatur kontrol, melanjutkan atau kembali ke lobi. Pilih **Kamera tetap** untuk mengurangi gerakan. Jika audio terkunci, tekan OK di TV atau klik petunjuk audio satu kali. Musik dan efek dapat dikendalikan dari HP atau TV.
5. Setelah lima frame, pilih **Main lagi**. Dalam duel kedua HP harus menyetujui dan pemain pembuka berganti. Rekor solo bertahan selama ruang TV aktif.

Jika koneksi putus, kembali ke **tab yang sama** sebelum 60 detik. Saat HP terputus, bola yang sedang melaju tetap dihitung. Jika TV dimuat ulang saat simulasi belum selesai, ulangi lemparan tersebut. Jika waktu habis, pertandingan yang belum tuntas dibatalkan. Menutup tab atau memulai ulang server dapat mengakhiri sesi.

## Menjalankan

Gunakan Node.js 22. Dari direktori proyek jalankan `npm ci` lalu `npm run dev`. Buka http://localhost:5173 di komputer atau alamat IP komputer pada port 5173 di TV. Gunakan browser yang mendukung WebGL 2, modul ES, import map dan WebAssembly.

- Hubungkan HP ke jaringan yang sama. Pindai QR pada TV atau buka alamat di bawah QR dan masukkan enam digit kode. Kode hanya berlaku selama halaman TV terbuka. Pilih **2 Pemain** di TV atau **Duel** di HP pertama untuk membuka tempat bagi HP kedua.
- Geser ibu jari ke kiri atau kanan dari mana saja di [area bidik biru](docs/controller.png). Angkat jari untuk mempertahankan arah, lalu geser lagi jika perlu. Lihat titik putih di lintasan TV. Usap bidang jingga ke atas untuk melempar. Usapan cepat menghasilkan tenaga lebih besar. Tekan **Tengah** untuk meluruskan arah.
- Pilih **Ayunan** pada koneksi HTTPS. Izinkan sensor, tahan bidang kalibrasi, ayunkan HP pendek ke depan, lalu lepas jari sambil tetap menggenggam HP. Kalibrasi tidak melempar bola. Ulangi gerakan untuk melempar. Jika sensor tidak terbaca dua kali, kontrol kembali ke usapan.
- Pin yang masih berdiri tetap di tempatnya. Dalam latihan, tekan **Atur ulang pin** untuk memulai susunan baru. Saat HP belum tersambung, gunakan pengatur arah dan tenaga di layar TV.
- Bila QR mengarah ke antarmuka jaringan yang salah, buka TV melalui alamat LAN yang benar atau tentukan PUBLIC_URL tanpa garis miring akhir.

### HTTPS untuk sensor

Server bawaan memakai HTTP untuk pengujian sentuh di LAN. Untuk sensor pada HP gunakan sertifikat yang dipercaya HP dan cocok dengan nama host. Contoh perintah jika sertifikat dan DNS lokal sudah tersedia di jaringan Anda.

~~~sh
CERT=/path/cert.pem KEY=/path/key.pem PUBLIC_URL=https://bowling.example.test:5173 npm start
~~~

Jika memakai reverse proxy dengan HTTPS, tentukan PUBLIC_URL sesuai alamat publik dan teruskan koneksi WebSocket pada jalur / ke server. Buka TV melalui alamat HTTPS yang sama. Prototipe ini ditujukan untuk pengujian terbatas di jaringan tepercaya.

## Pengujian

- `node test/aim.js` menguji touchpad di tiga ukuran layar HP, termasuk pembatalan, dua jari, dan sinkronisasi TV.
- `npm test` menguji langkah fisika pada beberapa tenaga, posisi pin tersisa, parit kiri dan kanan, pin bergoyang, dan penanganan gestur.
- `npm run e2e` memerlukan server HTTP aktif pada port 5173 serta Google Chrome. Playwright membuka TV 1280 × 720 dan HP simulasi 390 × 844, membaca piksel QR, mencoba kode salah dan benar, mengirim perintah lempar dua kali, melakukan kalibrasi dengan data sintetis dan memeriksa hasil. Uji tautan QR menggunakan localhost sebagai pengganti host LAN. Gambar uji tersimpan di /tmp/senja.png dan /tmp/ponsel.png.
- Tambahkan `/?stats` ke alamat TV untuk melihat median dan persentil ke-95 waktu antarbingkai selama lemparan terakhir serta draw call dan segitiga pada gambar terbaru. Angka 0 ms saat awal berarti belum ada sampel.

- `npm run game` memeriksa duel, jeda, pergantian HP, pemulihan setelah memuat ulang, panel TV pada 720p, 1080p, dan 4K, serta pertandingan solo di Chrome.
- `npm run duel` memakai dua klien WebSocket dan TV simulasi yang mengirim hasil strike untuk menguji skor seri, duplikasi hasil, pergantian pembuka, persetujuan main lagi, dan batas sambung ulang 60 detik.
- `npm run solo` menggunakan Chrome dan pengendali WebSocket untuk memainkan dua pertandingan dengan fisika TV dan memeriksa rekor sesi serta selebrasi.

### Profil TV RAM 2 GB

Halaman TV memilih profil ringan bila browser melaporkan RAM hingga 2 GB atau dikenali sebagai browser TV. Sebagian browser tidak melaporkan RAM, terutama melalui HTTP. Jika arena masih terasa berat, buka alamat TV dengan akhiran `/?quality=low`. Gunakan `/?quality=low&stats` untuk melihat statistik. Akses `/?quality=normal` untuk memulai dengan kualitas biasa. Resolusi masih bisa turun jika waktu render meningkat.

Profil ringan membatasi gambar 3D ke 960 × 540, menonaktifkan MSAA, dan mengurangi resolusi tekstur, detail geometri, jejak bola, serta jumlah partikel. UI, teks dan QR tetap mengikuti resolusi layar. Langkah fisika tetap 60 Hz. TV berhenti meminta bingkai saat tidak ada perubahan. Berkas WebP khusus TV tersedia di public/ dan dapat dibuat ulang dari aset sumber dengan `node scripts/tv-assets.js`.

**Perbandingan Chrome lokal.** Mode Fun, jendela 1920 × 1080, arena 960 × 540, CPU diperlambat 4×, tiga strike berturut-turut. Sebelum perubahan, profil ringan dipilih manual. Sesudahnya, Chrome melaporkan 2 GB melalui simulasi dan aplikasi memilih profil ringan otomatis. Jalankan `AUTO=1 npm run tv` dengan server aktif untuk mengulanginya.

| Ukuran | Sebelum | Sesudah |
|---|---:|---:|
| Draw call saat sepuluh pin siap | 30 | 12 |
| Segitiga pada kondisi yang sama | 9.328 | 5.332 |
| Geometri yang diunggah saat siap | 21 | 9 |
| Data gambar awal yang dimuat | 1.844.411 byte | 288.108 byte |
| Median / p95 interval bingkai benturan | 33,3 / 33,4 ms | 33,3 / 33,4 ms |

[Laporan awal](docs/tv-before.json) dan [laporan akhir](docs/tv-after.json) mencatat beban render dan transfer gambar. Data tersebut tidak mengukur keseluruhan RAM perangkat. Uji ketahanan fase 7 terdahulu memakai versi sebelum Miko dan SUPER. Untuk memeriksa versi terbaru di TV, buka `/?uji&quality=low` di tab terpisah.

### Penerimaan perangkat fisik yang masih terbuka

Ukur perubahan arah jari sampai titik bidik bergerak di TV dengan rekaman gerak lambat yang mencakup kedua layar. Ambil minimal 20 sampel di Wi-Fi rumah dan periksa p95 ≤150 ms. Catat model TV dan HP, browser, versi OS serta kondisi jaringan.

| Perangkat | Metode | Terbaca / 20 | Bola ganda | Catatan bidikan dan tenaga |
|---|---|---|---|---|
| Android | Usapan | — | — | — |
| Android | Ayunan | — | — | — |
| iPhone | Usapan | — | — | — |
| iPhone | Ayunan | — | — | — |

Target minimal 18 dari 20 per baris dan nol bola ganda. Coba membidik pin tunggal dan ulangi tenaga yang sama. Goyangkan HP tanpa menekan tombol dan pastikan bola tidak bergerak. Uji penolakan izin dan pembatalan ketika tab ditinggalkan.

## Fase 7 · Pengujian perangkat

Jalankan server seperti biasa dan buka alamat LAN di TV. Gunakan tab baru untuk setiap pengujian agar ruang pemain tidak ikut diuji.

| Halaman | Fungsi |
|---|---|
| Uji otomatis `/?uji` | Menjalankan satu pertandingan dan 10 pertandingan ulang. Tidak memerlukan HP. |
| Statistik permainan `/?stats` | Menampilkan ukuran render, draw call, segitiga, geometri, tekstur, p50 dan p95. |
| Profil ringan `/?quality=low&stats` | Membatasi arena ke 960 × 540 sejak awal. UI mengikuti resolusi layar. |
| Formulir pemain `/uji.html` | Mencatat hasil 10 pemain, durasi, latensi dan hasil TV. Data tersimpan di browser dan bisa diunduh sebagai JSON. |

**Di TV** tambahkan akhiran seperti `/?uji` ke alamat server. Contoh `https://bowling.example.com/?uji` untuk deployment HTTPS. Tekan OK untuk membuka audio, lalu biarkan halaman tetap aktif sampai laporan muncul. Panel dapat memakai beberapa menit untuk menyelesaikan semua permainan. Untuk menguji profil ringan langsung gunakan `/?uji&quality=low`. Muat halaman utama tanpa parameter untuk bermain normal.

Mode otomatis mengirim perintah seperti HP melalui WebSocket dari tab TV sendiri. Uji ini mengukur stabilitas permainan, bukan respons jaringan dari HP. Lemparan dimulai segera setelah giliran tersedia sehingga durasi otomatis tidak mewakili durasi permainan keluarga.

- P50 dan p95 berasal dari interval requestAnimationFrame pada bingkai kontak dan 500 ms sesudahnya, digabung untuk 30 benturan terbaru. Parit tidak disertakan. Sebelum ada benturan, teks p50 dan p95 memakai lemparan terakhir atau nol bila belum melempar.
- Pengurangan resolusi terjadi setelah lemparan dengan sedikitnya 15 interval dan median di atas 34 ms. Resolusi tetap rendah hingga halaman dimuat ulang agar tidak berubah-ubah. Fisika tetap 60 langkah per detik.
- Geometri dan tekstur menunjukkan jumlah sumber daya Three.js yang diunggah. Heap JS adalah estimasi browser jika tersedia. Keduanya tidak menunjukkan total RAM atau memori GPU. Periksa juga pemakaian proses pada perangkat acuan.
- Catat hasil TV di formulir. Gunakan HP nyata untuk mengukur respons bidikan, lalu lakukan sesi dengan pemain baru tanpa petunjuk tambahan. Catat setiap kendala yang menghambat penyelesaian pertandingan.

### Reproduksi pengujian lokal

Jalankan server dengan `npm run dev` pada terminal terpisah. Uji otomatis memakai Google Chrome melalui Playwright. Variabel BASE bisa diarahkan ke server pengujian lain.

~~~sh
npm test
npm run field
npm run e2e
npm run game
npm run duel
SLOWDOWN=4 npm run endurance
~~~

Perintah terakhir menulis hasil ke `docs/endurance.json`. Perlambatan CPU Chrome tidak meniru kapasitas RAM TV. Kriteria penerimaan lengkap ada di [PRD](PRD.md).

## Bermain bersama Miko

Pemain pertama memilih **Aktifkan Fun** di HP sebelum menekan Mulai. Setiap pemain bisa memilih bola sendiri di lobi. Mode Klasik tetap menjadi pilihan awal dan memakai fisika yang sama untuk keenam tampilan bola.

Dalam mode Fun, ketuk **SUPER** saat mendapat giliran lalu lempar seperti biasa. Ketuk lagi untuk membatalkan sebelum melempar. Setiap pemain mendapatkan satu kesempatan per pertandingan, termasuk pada frame bonus. Jatah kembali penuh ketika main lagi. Latihan bebas tidak menghabiskan jatah.

| Bola | Efek SUPER |
|---|---|
| Api | Bola lebih berat dan tumbukannya lebih kuat. |
| Es | Gesekan pin berkurang selama lemparan. |
| Petir | Satu pin terdekat mendapat dorongan ketika bola mendekati susunan pin. |
| Pelangi | Bola memantul dari tepi sebelum mencapai pin. |
| Miko | Jika tidak ada pin yang jatuh, ulangi lemparan dari posisi yang sama. Jika ada yang jatuh, skor berlaku seperti biasa. |
| Galaksi | Pin tertarik ke tengah saat bola mendekat. |

Miko memberi semangat lewat balon teks. Tekan OK di TV untuk membuka audio. Dialog menggunakan suara Indonesia yang tersedia di browser atau sistem operasi. Jika suara Indonesia tidak tersedia, teks tetap tampil. Getaran membutuhkan dukungan browser HP. Pilih **Kamera tetap** untuk mengurangi animasi, partikel, gerakan kamera dan gerak lambat.

Lihat [tampilan pertandingan Fun](docs/fun.png), [kontrol SUPER](docs/super.png) dan [reaksi Miko saat combo](docs/combo.png). Jalankan `npm run fun` untuk menguji kesempatan ulang, pemulihan HP, dan pantulan Pelangi. Uji `npm run solo` mencakup combo dan rekor baru, sedangkan `npm run duel` memeriksa kuota SUPER tiap pemain.
