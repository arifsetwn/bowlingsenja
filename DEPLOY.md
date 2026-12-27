# Bowling Senja di Dokploy

Buat satu **Application** untuk server HTTP dan WebSocket. Aplikasi ini menyajikan halaman TV dan HP dari alamat yang sama. Gunakan satu subdomain khusus, misalnya `bowling.example.com`, dan ganti contoh ini dengan domain milik Anda.

## Pengaturan aplikasi

| Pengaturan | Nilai |
|---|---|
| Sumber | GitHub · `arifsetwn/bowlingsenja` |
| Branch | `main` |
| Build Path | `/` (root repositori) |
| Build Type | `Dockerfile` |
| Dockerfile Path | `Dockerfile` |
| Docker Context Path | `.` |
| Replicas | `1` |
| Domain Path | `/` |
| Container Port | `3000` |
| HTTPS | Aktifkan dengan sertifikat Let's Encrypt |
| Health check | HTTP GET `/healthz` pada port 3000 |

Dockerfile menetapkan `NODE_ENV=production` dan `PORT=3000`. Biarkan perintah mulai bawaan. Server menyimpan ruang dan skor di memori. Beberapa replika dapat memisahkan TV dan HP ke ruang yang berbeda. Redeploy mengakhiri semua pertandingan aktif.

1. Arahkan DNS subdomain ke server Dokploy. Hubungkan repositori melalui penyedia GitHub dengan akses ke repo tersebut.
2. Pilih konfigurasi build di atas. Image menjalankan uji unit saat build. Jika tes gagal, periksa log sebelum mencoba lagi.
3. Tambahkan domain pada aplikasi. Gunakan port internal 3000 dan arahkan jalur akar ke aplikasi, termasuk koneksi WebSocket. Tidak perlu memublikasikan port 3000 langsung ke internet.
4. Untuk mengunci alamat QR, atur variabel runtime `PUBLIC_URL=https://bowling.example.com` sesuai domain sebenarnya. Jika dikosongkan, server menggunakan Host dan X-Forwarded-Proto dari proxy. Biarkan CERT dan KEY kosong karena TLS ditangani proxy.
5. Klik **Deploy**. Tunggu hingga sehat lalu periksa langkah verifikasi. Jika ingin deploy otomatis, aktifkan Auto Deploy untuk push ke main setelah konfigurasi GitHub selesai.

## Verifikasi sesudah deploy

- Buka `https://bowling.example.com/healthz`. Respons yang diharapkan adalah HTTP 200 dan `{"ok":true}`.
- Buka halaman utama di TV. Pindai QR. Pastikan alamat HP memakai HTTPS dan domain yang sama, tanpa port internal.
- Pastikan perubahan bidikan terlihat di TV. Uji satu lemparan, lalu coba sambungan kedua dalam mode Duel. Jika QR tidak muncul, periksa dukungan WebSocket di jalur `/` dan log kontainer.
- Untuk TV RAM 2 GB, tambahkan `/?quality=low&stats` atau gunakan `/?uji&quality=low` di tab baru.

## Verifikasi Docker lokal

~~~sh
docker build -t bowlingsenja:local .
docker run --rm -p 127.0.0.1:3000:3000 bowlingsenja:local
~~~

Dari terminal lain, jalankan `curl -fsS http://127.0.0.1:3000/healthz`. Untuk uji Chrome lokal, pasang dependensi dengan `npm ci` dan jalankan `BASE=http://localhost:3000 npm run e2e`.

Dokumentasi Dokploy membahas [jenis build](https://docs.dokploy.com/docs/core/applications/build-type) dan [pengaturan domain serta port kontainer](https://docs.dokploy.com/docs/core/domains/others).
