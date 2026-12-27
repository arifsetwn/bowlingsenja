# Bowling Senja
**PRD v0.1 · Draf untuk ditinjau · Nama sementara**

Satu lintasan bowling di TV ruang keluarga. Pemain menggeser ibu jari untuk membidik, mengayunkan HP pendek ke depan, lalu melepas tombol. Kamera mengikuti bola sampai terdengar benturan pin. Saat pin terakhir roboh, papan lampu di ujung lintasan menyala dan komentator berseru “Strike!”

## 1. Tujuan produk

Hadirkan keseruan mesin bowling arcade dalam sesi singkat untuk keluarga dan teman. Pemain baru bisa langsung mencoba tanpa memasang aplikasi atau membuat akun. Penonton bisa mengikuti giliran dan skor dari sofa. Setelah menekan tombol lempar, pemain cukup melihat TV.

| Indikator uji awal | Target MVP |
|---|---|
| Pemain baru berhasil melempar tanpa bantuan fasilitator | Minimal 8 dari 10 orang dalam 60 detik sejak QR terlihat |
| Pemain mengenali giliran, skor, dan sisa pin dari jarak 3 meter | Minimal 9 dari 10 orang menjawab ketiganya dengan benar |
| Durasi pertandingan setelah mulai, di luar jeda | Solo 2–4 menit, duel 4–8 menit |
| Respons bidikan dari gerakan jari sampai perubahan di TV | Persentil ke-95 ≤150 ms pada jaringan uji rumah |
| Kelancaran saat bola menghantam pin | Target 30 fps di TV acuan RAM 2 GB, diuji pada perangkat fisik |

Seluruh angka di atas merupakan sasaran uji. Model TV, versi browser, HP dan kondisi jaringan dicatat saat pengujian.

## 2. Lingkup rilis pertama

- **Solo** memakai satu HP. Pemain mengejar skor terbaik selama sesi TV aktif.
- **Duel lokal** memakai dua HP dan satu lintasan. P1 menuntaskan satu frame, disusul P2 pada frame yang sama. Pemain yang menunggu melihat nama pemain aktif dan sisa pin.
- **Satu arena**, lima frame per pemain, kontrol gerakan atau sentuhan, suara arcade, jeda, sambung ulang, dan main lagi tanpa memindai ulang.
- Setelah MVP, pertimbangkan duel bergantian dengan satu HP, putaran bola manual, mode klasik sepuluh frame, arena tambahan, dan replay. Akun, peringkat daring, dan pertandingan lintas TV berada di luar lingkup awal.

## 3. Alur pemain

1. **Buka di TV.** Layar langsung menampilkan lintasan dan QR. Teks utama “Pindai untuk main”. Tersedia alamat pendek dan kode ruang jika kamera sulit membaca QR.
2. **Hubungkan HP.** HP pertama menjadi P1 dan memilih Solo atau Duel. Untuk duel, P2 memindai QR yang sama. TV menampilkan status kedua pemain. Nama panggilan opsional dengan nilai awal P1 dan P2.
3. **Pilih kontrol.** Setiap pemain bisa memilih metode berbeda. Tampilkan demo singkat yang dapat dilewati. Pemain gerakan mencoba ayunan tanpa skor untuk kalibrasi. Pemain sentuhan langsung siap.
4. **Mulai dari HP.** Setelah semua siap, P1 menekan “Mulai”. TV menghitung mundur tiga detik. Setelah halaman TV terbuka, seluruh alur utama dapat diselesaikan tanpa remote.
5. **Main.** TV menampilkan “Giliran Rani · Lemparan 1”. Setelah bola berhenti, TV mengumumkan hasil, memperbarui skor dan menyiapkan pin. HP pemain berikutnya bergetar singkat bila didukung.
6. **Hasil.** Tampilkan skor akhir, jumlah strike dan spare, serta rekor sesi solo atau pemenang duel. Jika skor sama, tampilkan “Seri”. Dalam duel, kedua pemain memilih “Main lagi”. Pemain yang memulai lebih dulu bergantian setiap pertandingan. “Kembali ke lobi” mempertahankan koneksi.

## 4. Rasa lemparan dan kontrol HP

HP dalam posisi potret. Nama pemain dan status koneksi di atas, area bidik di tengah, tombol besar dalam jangkauan ibu jari di bawah. Tampilkan instruksi “Genggam HP erat. Beri ruang di sekitar. Lepaskan jari, tetap pegang HP.”

| Tahap | Gerakan | Sentuhan |
|---|---|---|
| Bidik | Geser mendatar untuk mengubah sudut dari titik awal tetap | Sama |
| Siapkan | Tahan tombol “Lempar” untuk mengunci arah dan mulai membaca ayunan | Sentuh area “Usap ke atas” untuk mengunci arah |
| Lempar | Ayun pendek ke depan dan angkat ibu jari di akhir ayunan | Usap ke atas dan angkat jari |
| Tenaga | Berdasarkan kecepatan ayunan relatif terhadap kalibrasi | Berdasarkan kecepatan usapan vertikal |
| Batal | Lepas tanpa ayunan yang terbaca | Angkat tanpa usapan yang cukup |

- TV menggambar garis bidik pendek di sepertiga awal lintasan. Sudut harus menjangkau pin terluar dan kedua parit. Arah bisa diubah sampai dikunci. Bola tidak dapat dikemudikan setelah dilepas.
- HP memproses sampel gerak secara lokal. Tenaga kedua metode dipetakan ke rentang kecepatan bola yang sama. Batasi tenaga maksimum agar ayunan ringan cukup untuk mencapai kecepatan penuh. Lemparan valid terlemah tetap mencapai area pin jika tetap di lintasan.
- Saat gerakan tidak terbaca, tampilkan “Coba ayun lagi” tanpa mengurangi kesempatan. Setelah dua kegagalan, tawarkan “Pakai usapan”. Jika izin ditolak atau sensor tidak tersedia, langsung sediakan usapan. Kalibrasi ulang dan ganti metode melalui jeda.
- Satu pelepasan menghasilkan maksimal satu bola. Kunci input sampai TV siap. Sentuhan terputus, HP terkunci atau tab ditinggalkan sebelum pelepasan membatalkan persiapan.

## 5. Aturan Bowling Senja

Gunakan skor bowling dengan pertandingan dipersingkat menjadi lima frame. Setiap frame dimulai dengan sepuluh pin dalam susunan segitiga. Satu frame biasa memberi maksimal dua lemparan.

| Hasil | Poin dan tindakan |
|---|---|
| Strike (X) | Sepuluh pin jatuh pada lemparan pertama. Tambahkan 10 dan hasil dua lemparan berikutnya. Frame biasa langsung selesai. |
| Spare (/) | Semua pin habis dalam dua lemparan. Tambahkan 10 dan hasil satu lemparan berikutnya. |
| Frame terbuka | Jumlah pin yang jatuh dalam dua lemparan. |
| Masuk parit (–) | Nol pin untuk lemparan tersebut. Bola tetap di parit. |

Bonus dihitung dari lemparan pemain yang sama. Pada frame kelima, strike memberi dua lemparan tambahan dan spare memberi satu. Pasang sepuluh pin baru setiap kali seluruh pin habis dan masih ada lemparan bonus. Jika bonus pertama setelah strike hanya menjatuhkan tujuh pin, bonus kedua membidik tiga pin tersisa. Bonus tidak menghasilkan kesempatan baru.

TV menampilkan total yang sudah pasti dan penanda “Bonus menunggu” pada frame yang belum lengkap. Tampilkan hasil tiap lemparan segera. Jangan umumkan pemenang sebelum bonus kedua pemain selesai.

**Contoh uji skor** — Setiap ruas dipisahkan oleh garis vertikal.

- `X | 7/ | 81 | -- | X X X` menghasilkan 20 + 18 + 9 + 0 + 30 = **77**.
- `-- | -- | -- | -- | 6/ 8` menghasilkan **18**.
- `-- | -- | -- | -- | X 7 2` menghasilkan **19**.
- Tujuh strike berturut-turut menghasilkan skor maksimum **150**. Sepuluh lemparan ke parit menghasilkan **0**.

## 6. Desain TV dan arahan seni

**Arena Senja** berada di lantai atas gedung arcade dengan jendela lebar menghadap siluet gunung dan kota Indonesia saat matahari terbenam. Lantai kayu berwarna madu, langit jingga keunguan, garis lampu biru, dan papan skor mekanis memberi identitas arena. Pin putih berkalung merah harus terbaca jelas di depan dinding biru gelap.

Gunakan gaya anime dengan bayangan dua tingkat, sorotan tajam pada bola, dan latar ilustrasi berlapis. Maskot orisinal berupa kucing operator arcade berjaket tim muncul di tepi layar saat menyambut pemain dan merayakan hasil. Jaga bagian tengah bebas dari ornamen bergerak selama membidik.

### Komposisi saat membidik

~~~text
  ● P1 Rani   38        FRAME 4/5          ◆ P2 Bima   32
                     Lemparan 2

                          ○                 Sisa 3
                       ○     ○              Diagram pin
                     /         \
                   /             \
                 /        ·        \
               /         ·           \
             /          ●              \
                  Rani, bidik lalu lempar
~~~

- Susun UI untuk layar 16∶9 pada 720p, 1080p, dan 4K. Sisakan margin aman 5% di setiap sisi. Pada acuan 1080p gunakan angka skor minimal 64 px, instruksi 44 px dan teks pendukung 32 px. Sesuaikan secara proporsional dan uji dari sofa.
- P1 memakai lingkaran biru, P2 wajik kuning. Nama, simbol, dan tulisan “Giliran” menyertai warna. Gunakan panel gelap solid di belakang teks. Sediakan navigasi tombol arah, OK, dan kembali untuk menu TV.
- Saat bola melaju, sembunyikan instruksi dan diagram. Kamera bergerak rendah mengikuti bola lalu berhenti sebelum pin agar seluruh benturan terlihat. Mode minim gerakan memakai kamera tetap. Setelah benturan, tampilkan diagram posisi pin yang benar-benar tersisa dan kartu skor lima frame.
- Untuk strike, nyalakan lampu lintasan berurutan lalu munculkan tulisan besar “STRIKE!” dengan garis aksi anime. Spare memakai sapuan cahaya dan bunyi dua nada. Parit cukup dengan bunyi pendek dan petunjuk arah. Batasi perayaan sekitar dua detik dan tampilkan setelah hasil pasti.
- Suara gelinding mengikuti laju bola. Prioritaskan bunyi benturan di atas musik. Semua aba-aba suara memiliki padanan visual. Sediakan kontrol suara dari HP dan TV.

## 7. Simulasi dan sinkronisasi

TV menjalankan Three.js dan simulasi fisika. HP mengirim arah serta perintah lempar final melalui koneksi waktu nyata. Server mengelola ruang, giliran, catatan lemparan dan skor. HP tidak perlu merender arena.

1. Server hanya menerima lemparan dari pemain aktif pada giliran yang sedang terbuka. Beri setiap lemparan ID unik. Perintah ulang dengan ID sama mengembalikan status sebelumnya.
2. TV menjalankan simulasi langkah tetap, mulai dari 60 langkah per detik, terpisah dari laju gambar. Uji tumbukan bola cepat agar tidak menembus pin. Simulasikan benturan antarpin, gesekan dan rotasi bola. Tanpa pengacakan jumlah pin.
3. Setelah bola melewati area pin, tunggu pin tenang selama 0,5 detik, maksimal 4 detik. Usulan awal menganggap pin jatuh bila kemiringan akhirnya ≥45° dari vertikal atau keluar dari dek. Uji khusus pin bergoyang yang kembali tegak.
4. TV mengirim hasil dan posisi pin yang masih berdiri. Server memeriksa konsistensi dengan susunan awal, mencatat hasil sekali, kemudian menyiarkan skor. Bersihkan pin jatuh dan pertahankan posisi pin berdiri untuk lemparan kedua.

| Gangguan | Perilaku yang diharapkan |
|---|---|
| HP terputus | Selesaikan bola yang sudah diterima, jeda sebelum lemparan berikutnya. Beri 60 detik untuk kembali lewat tab yang sama. Jika habis, kembali ke lobi tanpa pemenang. |
| TV dimuat ulang | Pulihkan hasil terakhir yang tercatat. Jika simulasi terputus sebelum hasil tercatat, batalkan ID lama dan ulangi lemparan dari susunan sebelumnya tanpa penalti. |
| Ruang penuh atau kode lama | Tampilkan alasan dan pilihan memasukkan kode baru. Jangan mengambil alih pemain aktif. |
| Browser TV tidak mendukung renderer | Beri pesan sebelum memasangkan HP dan petunjuk membuka game di laptop yang tersambung ke TV. |

## 8. Anggaran performa Three.js

Prioritaskan TV RAM 2 GB. Mulai dengan WebGLRenderer pada resolusi internal maksimal 1280 × 720 untuk profil ringan. Render teks dan QR melalui HTML/CSS pada resolusi tampilan. Turunkan resolusi arena hingga 960 × 540 jika waktu render terus melampaui anggaran. Pertahankan ukuran UI dan langkah simulasi.

- Batas awal profil ringan per gambar sebanyak 60 draw call dan 100 ribu segitiga termasuk efek. Gunakan geometri bersama untuk pin, instancing untuk dekorasi berulang, pencahayaan statis pada arena dan bayangan kontak sederhana. Hindari pantulan waktu nyata dan bloom layar penuh.
- Siapkan shader dan efek sebelum lemparan pertama. Pakai ulang objek fisika dan partikel. Saat beban tinggi, kurangi partikel dan animasi latar lebih dahulu.
- Ukur waktu per gambar serta statistik renderer.info setelah render. Catat jumlah geometri dan tekstur selama sepuluh pertandingan ulang. Jumlahnya harus stabil setelah pemanasan. Periksa penggunaan memori secara terpisah.
- Uji 30 benturan pada TV fisik. Target median waktu per gambar ≤34 ms dan persentil ke-95 ≤50 ms selama benturan. Catat hasil profil ringan dan resolusi yang dipakai. Simulasi desktop hanya untuk pemeriksaan awal.

## 9. Fase pengembangan dan kriteria penerimaan

**Status** — Fase 1–6 sudah diimplementasikan. Uji otomatis lokal lulus. Validasi jaringan rumah dan sensor Android serta iPhone masih tertunda. Lihat [catatan pengujian](README.md#pengujian). Fase 7 lulus pengujian Chrome lokal. Penerimaan akhir menunggu validasi perangkat fisik dan uji keluarga. Setiap fase diakhiri dengan demo yang bisa dimainkan dan catatan hasil uji. Tandai fase selesai setelah seluruh kriteria lulus terpenuhi.

### Fase 1 · Lintasan dan fisika Three.js

**Demo** — Lempar bola dari browser TV menggunakan kontrol uji untuk mengatur arah dan tenaga.

- [x] Bangun lintasan berskala konsisten, dua parit, satu bola, sepuluh pin, dan kamera tetap.
- [x] Terapkan simulasi dan deteksi pin jatuh sesuai bagian 7. Sediakan pengaturan ulang susunan pin.
- [x] Rekam waktu per gambar dan statistik render awal sebagai pembanding saat menambahkan aset anime.

**Lulus jika** bola cepat tidak menembus pin, bola di parit tidak kembali ke lintasan, pin yang kembali tegak tetap dihitung berdiri, dan lemparan kedua mempertahankan posisi pin tersisa.

### Fase 2 · Koneksi TV dan HP

**Demo** — Pemain memindai QR, menggeser bidikan di HP, lalu mengusap untuk melempar bola di TV.

- [x] Buat ruang permainan, QR, kode manual, dan indikator koneksi pada kedua layar.
- [x] Hubungkan kontrol sentuhan dengan simulasi fase 1. Terapkan penguncian arah, pembatalan, dan ID unik per lemparan.
- [ ] Ukur latensi bidikan dan uji pengiriman ulang perintah yang sama.

**Lulus jika** kedua cara masuk berhasil, kode kedaluwarsa ditolak, satu usapan valid menghasilkan tepat satu bola meskipun perintah terkirim ulang, dan latensi memenuhi target bagian 1.

### Fase 3 · Ayunan HP dan kalibrasi

**Demo** — Pemain mencoba ayunan tanpa skor, lalu membidik pin tertentu dan melempar sambil melihat TV.

- [x] Tambahkan izin sensor, kalibrasi, tombol tahan–lepas, petunjuk keselamatan, dan batas tenaga.
- [x] Sediakan perpindahan ke usapan saat sensor ditolak, tidak tersedia, atau sulit digunakan.
- [ ] Uji 20 lemparan per metode pada masing-masing platform Android dan iPhone. Catat keberhasilan, lemparan ganda, kemampuan membidik pin tunggal, dan konsistensi tenaga.

**Lulus jika** minimal 18 dari 20 lemparan disengaja terbaca pada setiap kombinasi platform dan metode, tanpa bola ganda. Menggoyang HP tanpa menahan tombol tidak memicu lemparan.

**Keputusan sebelum fase 4** — Jika pemain sering gagal karena waktu melepas tombol, bandingkan dengan pelepasan otomatis di puncak ayunan saat tombol ditahan. Pilih metode bawaan berdasarkan hasil uji dan kenyamanan pemain.

### Fase 4 · Pertandingan solo

**Demo** — Satu pemain menyelesaikan lima frame, melihat hasil, dan langsung bermain lagi dari HP.

- [x] Bangun alur lobi, hitung mundur, giliran, jeda, hasil, dan main lagi.
- [x] Terapkan skor bagian 5, termasuk bonus tertunda, susunan pin pada frame terakhir, dan rekor sesi.
- [x] Tampilkan kartu skor, sisa pin, serta instruksi lemparan pada UI TV dengan margin aman sejak awal.

**Lulus jika** semua contoh skor bagian 5 lolos uji otomatis, termasuk skor 0 dan 150. Pemain dapat menyelesaikan dua pertandingan berturut-turut tanpa remote atau memindai ulang QR.

### Fase 5 · Duel dan pemulihan koneksi

**Demo** — Dua pemain menggunakan metode kontrol berbeda, bergantian bermain, lalu melanjutkan pertandingan setelah salah satu HP terputus.

- [x] Tambahkan P2, penanda giliran, status menunggu, dan penolakan input pemain yang belum mendapat giliran.
- [x] Pisahkan bonus tiap pemain. Tangani seri, persetujuan main lagi, dan pergantian pemain pembuka.
- [x] Uji ruang penuh, HP terputus saat membidik dan saat bola bergerak, batas 60 detik, serta TV dimuat ulang sebelum dan sesudah pencatatan skor.

**Lulus jika** duel lima frame selesai dengan skor yang tepat, tidak ada lemparan hilang atau dihitung dua kali setelah pemulihan, dan setiap gangguan mengikuti bagian 7.

### Fase 6 · Arena anime dan pengalaman arcade

**Demo** — Mainkan pertandingan lengkap di Arena Senja dengan kamera bergerak, suara benturan, dan selebrasi.

- [x] Terapkan arahan seni bagian 6, termasuk latar kota, material bola dan pin, maskot, serta papan lampu.
- [x] Tambahkan kamera pengikut bola, mode minim gerakan, musik, efek suara, dan perayaan strike serta spare.
- [x] Periksa tampilan 720p, 1080p, dan 4K. Bandingkan biaya render dengan hasil fase 1 setelah setiap kelompok efek ditambahkan.

**Lulus jika** pin dan arah bidik tetap terlihat, teks tidak terpotong, seluruh aba-aba dipahami saat suara dimatikan, kamera tetap dapat dipilih, dan profil ringan memenuhi anggaran draw call serta segitiga bagian 8.

### Fase 7 · Validasi TV fisik dan kesiapan rilis

**Demo** — Keluarga mencoba solo dan duel dari sofa tanpa arahan pengembang, mulai dari pemindaian QR hingga bermain ulang.

- [ ] Uji dengan 10 pemain baru. Ukur waktu menuju lemparan pertama, keterbacaan dari 3 meter, durasi pertandingan, dan latensi sesuai bagian 1.
- [ ] Uji 30 benturan dan 10 pertandingan ulang pada TV fisik RAM 2 GB sesuai bagian 8. Catat resolusi internal, waktu per gambar, memori, dan stabilitas koneksi.
- [x] Sesuaikan kualitas visual bila diperlukan. Ulangi pengujian yang gagal dan periksa kembali skor, kontrol, serta pemulihan koneksi pada versi calon rilis.

**Lulus jika** semua target bagian 1 dan 8 tercapai, sepuluh pertandingan ulang berjalan tanpa memuat ulang halaman atau kehilangan koneksi akibat pergantian ronde, dan tidak ada masalah yang menghalangi pertandingan selesai. Jika TV acuan belum tersedia, tandai validasi perangkat sebagai tertunda.


### Hasil sementara fase 7

Pada Chrome desktop dengan perlambatan CPU 4×, satu pertandingan ditambah sepuluh pertandingan ulang selesai tanpa memuat ulang atau kehilangan koneksi. Seluruh pertandingan menggunakan pengendali otomatis dengan arah dan tenaga tetap. Skor masing-masing 150. Hasil ini menguji alur pengulangan dan konsistensi simulasi.

| Pengukuran | Hasil lokal |
|---|---|
| 30 benturan terakhir pada 1280 × 720 | 944 sampel, median 16,7 ms, p95 16,7 ms |
| Lintasan dengan sepuluh pin dan bola siap | 30 draw call, 9.328 segitiga |
| Sumber daya sesudah setiap pertandingan | 21 geometri dan 4 tekstur, heap JavaScript sekitar 10–13 MB |
| Latensi bidikan lokal di Chrome | p95 15,8 ms, belum mencakup panel TV dan Wi-Fi rumah |
| Regresi | 14 uji unit, QR, usapan, sensor simulasi, solo, duel, muat ulang TV, sambung ulang, batas 60 detik, ekspor formulir, profil 540p |

[Laporan per pertandingan](docs/endurance.json) · [Panduan uji TV dan pemain](README.md#fase-7--pengujian-perangkat)

Angka heap JavaScript tidak mencakup seluruh proses browser, memori WASM dan GPU. Uji TV RAM 2 GB, Android, iPhone, waktu bermain alami, keterbacaan dari sofa dan keberhasilan 10 pemain baru masih harus diukur secara langsung.

## 10. Pembaruan Fun

### Fase 8 · Miko

Miko bersiap, mengikuti lemparan, bertepuk tangan, melompat, menunjukkan mata berbintang, mengacungkan jempol atau tertawa kecil sesuai hasil. Dialog Indonesia disertai balon teks dan mengikuti pengaturan suara TV. Suara memakai sintesis bawaan perangkat jika bahasa Indonesia tersedia. Belum ada rekaman karakter khusus.

### Fase 9 · Efek arcade

Jejak bola sesuai warna, percikan bintang saat benturan, konfeti, sapuan pelangi saat spare, Double untuk dua strike beruntun, Super Combo mulai strike ketiga, dan hujan bintang saat rekor solo baru. Kombinasi dihitung per pemain. Mode Fun menambahkan wajah pin dan gerak lambat singkat ketika pin terakhir mulai miring. Kamera tetap mengurangi efek. Getaran dikirim ke HP yang melempar ketika terjadi benturan. Efek suara tepuk tangan sintetis tersedia. Rekaman sorakan penonton belum terpasang.

### Fase 10 · Koleksi bola

Klasik tetap menjadi pengaturan awal. P1 menentukan mode pertandingan. Kedua pemain memilih bola masing-masing di lobi. Server memvalidasi SUPER sekali per pemain per pertandingan dan mencatat pemakaian hanya saat hasil diterima. Bola Miko mengulang lemparan nol pin tanpa mengubah skor atau susunan pin. Lihat [aturan lengkap](README.md#bermain-bersama-miko).

Validasi ulang di TV fisik tetap diperlukan setelah penambahan efek. Laporan ketahanan fase 7 berasal dari versi sebelum pembaruan ini.
