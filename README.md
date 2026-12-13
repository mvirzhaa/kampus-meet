# UIKA Meet — Video Conference Kampus

Aplikasi video conference untuk kuliah daring, seminar bersertifikat, dan rapat kampus. Tampilan halaman depan terinspirasi Tampil.id, ruang meeting mengikuti alur yang sudah dikenal (gaya BigBlueButton): pilih audio, atur kamera, presentasi + whiteboard, chat, catatan bersama, polling, dan kunci peserta.

Nama aplikasi, nama kampus, dan domain email bisa diganti lewat `.env` (`APP_NAME`, `CAMPUS_NAME`, `ALLOWED_EMAIL_DOMAINS`).

## Fitur

**Halaman depan & akun**
- Beranda: gabung dengan ID room, *Buat Meeting Baru* (mulai sekarang / buat untuk nanti / jadwalkan), daftar event mendatang, tata cara mengikuti event.
- **Masuk lewat SSO E-Portal UIKA** (opsional): civitas klik modul Meet di dasbor E-Portal dan langsung masuk; peran institusional (dosen/mahasiswa/staf/admin) ikut terbawa. Login & daftar lokal tetap ada untuk peserta luar kampus.
- Login & daftar (bisa dibatasi ke email kampus). Pengguna pertama yang mendaftar otomatis menjadi **admin**; satu akun bisa dikunci sebagai **super-admin** lewat `ADMIN_EMAIL` di `.env`.
- **Panel Admin** (`/admin`, khusus admin): kelola **kategori event** (tambah/ubah nama/nonaktifkan/hapus — tanpa perlu ubah kode), kelola **pengguna** (cari, jadikan admin atau turunkan, nonaktifkan akun, reset password, buka kunci login), serta lihat & hapus **seluruh meeting dan event** milik siapa pun.
- **Panel Admin** juga berisi: **Statistik** (grafik harian/mingguan/bulanan: event & meeting dibuat, pengguna yang mengakses, pengguna paling aktif), **ubah semua event**, **Sertifikat Peserta** (semua peserta hadir + status sertifikat, unduh CSV), dan **Masukan** (rating & komentar dari chatbot serta masukan pengguna login). Semua tabel admin berhalaman dan bisa dicari/difilter.
- **Fitri, asisten virtual** (halaman depan web & aplikasi Android, Indonesia/English): menyapa "Assalamualaikum, Kak", menjawab dari basis pengetahuan bawaan server, dan meminta rating 1–5 bintang + masukan di akhir percakapan. Pengguna yang login bisa menanyakan **"undangan saya"** — Fitri membalas daftar undangan beserta tautan gabungnya (dan tautan meeting terjadwal milik sendiri); di aplikasi, tautan itu langsung membuka meeting. Opsional: isi `CHATBOT_AI_KEY` (Claude API) agar pertanyaan bebas dijawab AI dengan basis pengetahuan yang sama; nama persona bisa diganti lewat `CHATBOT_NAME`.
- Pengguna yang login dapat mengirim **masukan teks** lewat Dasbor → Masukan.
- **Undangan event**: pembuat event (atau admin) memilih pengguna terdaftar yang boleh hadir (akun admin tidak ditampilkan), dari web (Dasbor → Event → **Undang**) maupun aplikasi Android (Event → **Kelola**). Satu tombol **Kirim undangan** mengirim email (tautan gabung, tombol **Simpan ke Google Calendar**, lampiran `.ics`) dan push notification ke aplikasi. Mode **Khusus peserta undangan** (aktif otomatis saat undangan pertama ditambahkan, bisa dimatikan) membuat hanya peserta undangan yang bisa masuk; peserta undangan tidak perlu password event. Peserta melihat undangannya di Dasbor → Event → *Undangan untuk saya* dan di aplikasi.
- **Pengingat otomatis 30 menit sebelum event** (`REMINDER_MINUTES`): push notification ke aplikasi + email ke setiap peserta undangan dan penyelenggara. Bila jadwal event diubah, pengingat mengikuti jadwal baru dan undangan ditandai perlu dikirim ulang.
- **Peralihan moderator otomatis**: bila moderator terputus/keluar dan tidak ada moderator lain, ±8 detik kemudian peran moderator dialihkan ke peserta yang hadir paling awal (pengguna login didahulukan dari tamu) sehingga meeting tetap berjalan. Bila koneksi moderator putus mendadak (bukan menutup tab), server media baru mendeteksinya ±20 detik kemudian.
- **Panel Admin → Aplikasi Android**: unggah APK terbaru (versi dibaca otomatis dari APK) beserta keterangan pembaruan. Halaman depan menampilkan tombol **Unduh aplikasi Android** + QR + catatan pembaruan; aplikasi yang terpasang menawarkan pembaruan ke pengguna.
- **Meeting langsung & terjadwal**: pembuat ditanya dulu *Pakai password?* — default **tanpa password**; bila ya, password diketik sendiri atau diacak dan selalu terlihat (Dasbor → Meeting Saya, menu Info di dalam room — hanya untuk pembuat/admin). Tidak ada lagi password tersembunyi. Room lama tetap memakai password yang sudah ada.
- Dasbor: daftar meeting (ID, password, link moderator & peserta, salin undangan, ubah, rekap kehadiran + unduh CSV, hapus), event, sertifikat, akun.
- Event: buat event (jadwal, kuota, narasumber, durasi minimum hadir), pendaftaran peserta, kehadiran tercatat otomatis, **sertifikat digital otomatis** dengan halaman verifikasi publik; tombol **Unduh PDF** membuat file PDF A4 langsung di browser (juga dipakai aplikasi Android lewat `/sertifikat/KODE?unduh=1`).
- **Sertifikat narasumber / pemateri**: penyelenggara (atau admin) menambahkan nama + peran (Narasumber, Pemateri, Keynote Speaker, Moderator, …) lewat Dasbor → Event → tombol 🏅 *Sertifikat narasumber*. Sertifikat memakai desain event yang sama dengan kalimat khusus (`{peran}`, bisa diubah), berkode & QR verifikasi, bisa ditautkan ke akun narasumber (muncul di *Sertifikat saya*), dan bisa **dicetak sekaligus** di `/cetak-sertifikat/ID_EVENT` (satu sertifikat per lembar A4; tersedia juga untuk seluruh sertifikat peserta) atau diunduh sebagai satu PDF.
- **Poster event & bagikan** (`/poster/ID_EVENT`, Dasbor → Event → *Poster*): poster 1080×1350 (4:5, pas untuk Instagram/WhatsApp) digambar di browser dengan latar default **hijau UIKA Meet** (5 tema lain + warna bebas). Judul, ringkasan, narasumber, jadwal, platform, dan **logo sponsor** ditarik dari data event; penyelenggara menambahkan foto narasumber (maks. 4), benefit peserta, kontak, dan QR pendaftaran. *Simpan & terbitkan* mengunggah PNG ke server dan menghasilkan satu tautan **`/p/SLUG`** — saat ditempel di WhatsApp/Facebook muncul pratinjau gambar poster (Open Graph). Tombol bagikan: WhatsApp (keterangan + tautan), Facebook, Instagram (bagikan gambar di HP / unduh + salin keterangan), unduh PNG, dan salin **keterangan otomatis** berformat emoji (bisa diedit).
- **Aplikasi Android bisa membuat & mengelola event** (Event → *Event saya* → **Buat Event**): form lengkap (judul, kategori, narasumber, jadwal WIB, kuota, durasi minimal, password event, penanda tangan, template sertifikat, logo sponsor dari galeri), ubah/hapus, undangan, **narasumber & sertifikat narasumber**, **peserta & ulasan**. Editor visual yang berat — **poster**, **desain sertifikat** (geser posisi teks, latar sendiri), dan **cetak massal** — dibuka di dalam aplikasi lewat WebView dengan *serah-terima sesi* satu kali pakai (`POST /api/auth/handoff` → `/auth/handoff?c=…`, berlaku 60 detik, hanya menuju `/poster/ID`, `/desain-sertifikat/SLUG`, `/cetak-sertifikat/ID`), sehingga fiturnya identik dengan web.
- **Rekaman & transkrip per event** (Dasbor → Event → *Rekaman & Transkrip*): semua rekaman room event (unduh langsung dari Google Drive / putar) dan transkrip tiap sesi (unduh PDF, Word, TXT) di satu tempat. Juga di aplikasi Android: detail event → Kelola event → *Rekaman & transkrip*.
- **Lencana APT Unggul** (BAN-PT) di hero halaman depan (`src/img/apt-unggul.png/.webp`).
- **Template poster**: Gradasi, Diagonal, Terang, Malam, Minimal — dipilih di editor poster dengan pratinjau mini. Foto narasumber tampil utuh tanpa tulisan/gradasi di atasnya; nama & jabatan ditulis di area tersendiri (di bawah foto, atau di samping foto bila narasumber tunggal tanpa daftar benefit).
- **Rating & ulasan event** (tidak wajib): setelah meeting berakhir atau setelah peserta keluar, peserta terdaftar bisa memberi 1–5 bintang, menilai **tiap narasumber**, dan menulis komentar — di web (halaman event, banner Dasbor, dan layar akhir meeting) maupun aplikasi Android. Bisa diubah sampai 30 hari setelah event; penyelenggara tidak bisa menilai event sendiri; nama penulis ditampilkan tersamar (mis. "Budi S."). Penyelenggara melihat semua ulasan lewat tombol *Ulasan*.
- **Panel Admin → Rating Event**: KPI (jumlah ulasan, rata-rata, % puas 4–5★, komentar), sebaran bintang, rata-rata **per kategori** dan **per narasumber**, tren bulanan, event terbaik/perlu perhatian, serta daftar semua ulasan (cari, filter bintang/komentar) dengan filter periode & kategori.

**Ruang meeting** (sesuai fitur di video referensi)
- Halaman *Join Meeting Room*: nama tampilan + password room; link moderator/peserta tanpa password.
- Dialog *Bagaimana Anda ingin bergabung ke audio?* → **Mikrofon** (dengan cek level & pilih speaker) atau **Hanya mendengar**.
- *Pengaturan kamera*: pilih kamera, kualitas (180p/360p/720p), **latar virtual & blur**, kecerahan, cermin.
- **Presentasi PDF** (unggah, pilih, izinkan unduh, hapus), navigasi slide tersinkron, zoom, sesuaikan lebar.
- **Whiteboard**: pointer, geser, pena, penghapus, kotak, lingkaran, garis, panah, teks, warna, ketebalan, urungkan, hapus semua; mode *whiteboard bersama*.
- **Chat publik** (tautan aman, simpan/salin/hapus), **chat privat**, **catatan bersama**, **polling** (Ya/Tidak, Benar/Salah, A–D, kustom) dengan publikasi hasil.
- Daftar pengguna: indikator moderator/presenter/mikrofon/kamera/bicara/angkat tangan; menu per peserta (chat privat, jadikan presenter/moderator, matikan mikrofon, keluarkan, keluarkan & blokir).
- **Breakout room**: moderator membagi peserta ke beberapa ruang kecil, berkeliling antar ruang,
  dan menerima permintaan bantuan dari dalam ruang. Pembagian bertahan bila server di-restart.
- Menu moderator: matikan mikrofon semua (atau kecuali presenter), **Kunci peserta (lock viewers)** — kamera, melihat kamera lain, mikrofon, chat publik, chat privat, catatan, daftar pengguna — turunkan semua tangan, simpan daftar nama.
- Berbagi layar (presenter/moderator), angkat tangan, reaksi emoji, status koneksi, timer, layar penuh, pintasan keyboard, akhiri meeting untuk semua.
- **Bilah kontrol melayang** yang tersembunyi otomatis (muncul saat kursor ke bagian bawah, saat layar disentuh, atau lewat tombol ˄); bisa disematkan agar selalu tampil.
- **Strip peserta** di atas presentasi: semua peserta tampil (avatar bila kamera mati) dengan panah geser kiri/kanan. Menu **Tata letak**: *Presentasi + strip peserta*, *Galeri semua peserta* (tombol G), atau *Presentasi saja*.
- **Transkripsi otomatis (Bahasa Indonesia / English)** dengan nama pembicara: teks langsung (CC) di layar, panel Transkrip, dan notulen tersimpan per sesi di Dasbor (lihat, salin, unduh TXT, hapus).
- **Rekam di server** (LiveKit Egress): MP4 H.264 **720p 15 fps** (±0,4 GB/jam) berisi presentasi/whiteboard, layar, kamera, suara, dan teks CC; otomatis diunggah ke **folder Google Drive** (satu subfolder per rekaman), lalu dihapus dari server. Status & tautan di Dasbor → Rekaman. Mode cadangan `RECORDING_MODE=local` merekam di browser moderator.
- **Presensi otomatis**: setiap masuk/keluar tercatat; laporan per sesi berisi masuk pertama, keluar terakhir, durasi (keluar terakhir − masuk pertama), waktu aktif, jumlah masuk — unduh **Excel (.xlsx)** atau **PDF**.
- **Sertifikat** hanya untuk peserta dengan durasi minimal **15 menit** (`CERT_MIN_MINUTES`).
- Responsif untuk ponsel.

## Aplikasi Android

Folder `mobile/` berisi aplikasi Android (React Native + Expo). Aplikasi ini memakai server yang sama dan menyediakan:

- meeting dengan tampilan ala Zoom mobile, termasuk **presentasi PDF + whiteboard** (dirender lewat halaman `/m/pres`);
- **berbagi layar HP** (moderator/presenter), tombol **mulai rekam** & **mulai transkripsi** untuk moderator;
- transkripsi + terjemahan Indonesia ⇄ Inggris di perangkat;
- pengingat azan 5 waktu;
- tab **Undangan** (dengan angka badge) dan kartu *Undangan untuk Anda* di beranda — ketuk undangan yang room-nya sudah dibuka untuk **langsung masuk meeting**; kelola undangan untuk event milik sendiri (Event → *Event saya*); **pengingat 30 menit sebelum event**;
- **Fitri**, asisten virtual (tombol *Tanya Fitri* di beranda / Akun) yang juga memberikan tautan undangan milik pengguna;
- **Sertifikat saya** (Akun): sertifikat peserta & narasumber dengan tombol **Unduh PDF**, Lihat, dan Bagikan tautan verifikasi;
- **tetap login sampai pengguna menekan Keluar** (token sesi tersimpan aman di HP, berlaku `SESSION_DAYS_APP` hari dan diperpanjang otomatis setiap dipakai; saat offline/server gangguan status login tidak hilang);
- **bagikan poster event** ke WhatsApp, Facebook, Instagram (gambar PNG + keterangan) dari detail event;
- **rating & ulasan event** setelah meeting (banner di beranda, detail event, dan tawaran otomatis setelah keluar meeting);
- **pemberitahuan versi baru** dari APK yang diunggah admin.

**Merilis versi baru:** naikkan `version` di `mobile/app.json` (mis. 1.1.0 → 1.2.0), jalankan workflow *Android APK*, lalu unggah APK hasilnya di **Panel Admin → Aplikasi Android** beserta keterangan pembaruan. `versionCode` dinaikkan otomatis oleh workflow (nomor run GitHub Actions) — Android hanya mau memperbarui aplikasi bila `versionCode` APK baru lebih besar. APK harus ditandatangani dengan kunci yang sama dengan versi terpasang (pakai secret keystore di bawah), kalau tidak pengguna harus mencopot versi lama dulu.

### Undangan, email & push notification

1. **Email (SMTP)** — isi `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` di `.env`, restart, lalu buka Dasbor → **Integrasi** → *Kirim email uji ke saya*. Email dikirim lewat antrean (dicoba ulang otomatis bila server SMTP sedang gangguan); status antrean dan error terakhir tampil di halaman yang sama.
2. **Push notification Android (Firebase)**:
   - Buat project di [Firebase Console](https://console.firebase.google.com) → *Add app* → Android, paket `id.ac.uikabogor.meet` → unduh `google-services.json`.
   - Simpan isi file itu sebagai secret GitHub **`GOOGLE_SERVICES_JSON`** (Settings → Secrets and variables → Actions), lalu bangun ulang APK. Tanpa secret ini APK tetap dibangun, hanya saja pengingat event memakai notifikasi lokal di HP (undangan baru tidak muncul sebagai push).
   - *Project settings → Service accounts → Generate new private key* → simpan sebagai `secrets/firebase-sa.json` di server dan isi `FCM_SERVICE_ACCOUNT_FILE=/app/secrets/firebase-sa.json` (Docker) atau path lengkapnya (tanpa Docker). Restart, cek di Dasbor → Integrasi.
3. Pengingat dikirim `REMINDER_MINUTES` (bawaan 30) menit sebelum event ke peserta undangan dan penyelenggara.

**Tautan meeting di HP Android dibuka di aplikasi lebih dulu.** Halaman gabung (`/j/…`) di Chrome Android otomatis mencoba membuka aplikasi; bila belum terpasang, peserta tetap lanjut di browser. Agar tautan dari WhatsApp/email langsung terbuka di aplikasi tanpa lewat Chrome (Android App Links), isi `ANDROID_CERT_SHA256` di `.env` dengan sidik jari SHA-256 sertifikat penanda tangan APK (`keytool -printcert -jarfile uika-meet.apk`), lalu pasang ulang aplikasinya. Server menyajikannya di `/.well-known/assetlinks.json`. Opsional: `ANDROID_APP_URL` = link unduhan APK yang ditampilkan di halaman gabung.

APK dibangun otomatis lewat GitHub Actions (`.github/workflows/android-apk.yml`). Panduan lengkapnya ada di `mobile/README.md`.

Tanpa keystore rilis, APK ditandatangani dengan kunci debug Expo &mdash; cukup untuk
pemasangan manual, tidak untuk Play Store. Untuk kunci sendiri, isi secret
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, dan
`ANDROID_KEY_PASSWORD` di **Settings &rarr; Secrets and variables &rarr; Actions**.

Build hanya menghasilkan arsitektur `arm64-v8a` (lihat `.github/workflows/android-apk.yml`).
Itu memperkecil APK secara signifikan, tetapi **HP Android 32-bit tidak bisa memasangnya** &mdash;
Android menampilkannya sebagai "aplikasi tidak kompatibel" tanpa penjelasan. Bila ada laporan
semacam itu, tambahkan kembali `armeabi-v7a` pada `-PreactNativeArchitectures`.

> **Aplikasi mobile kini mendukung SSO E-Portal** lewat tab khusus di layar masuk.
> Lihat "Login SSO dari aplikasi Android" di bawah.

## Notifikasi azan (web)

Situs dan ruang meeting menampilkan pengingat saat masuk waktu salat 5 waktu (wilayah Jakarta, WIB; parameter Kemenag RI), lalu memutar takbir pembuka azan.

Unggah rekaman takbir (MP3/M4A/OGG/WAV, maks. 3 MB) di **Panel Admin → Notifikasi Azan**. Selama belum ada rekaman, yang terdengar adalah bunyi lonceng lembut.

Setiap pengguna dapat mengatur pengingatnya lewat tautan **Jadwal Salat & Azan** di footer, atau lewat menu ⋮ di ruang meeting.

## Arsitektur (fokus: ringan di server)

```
Browser ──HTTPS──▶ Caddy ──▶ App Node.js (halaman, login, API, SQLite)      ← sangat ringan
   │
   └──WebRTC (UDP)──▶ LiveKit SFU (meneruskan audio/video tanpa transcoding)
```

Kenapa ringan:
- **SFU, bukan MCU**: server hanya meneruskan paket, tidak mendekode/mengencode video. Jauh lebih hemat CPU dibanding BigBlueButton (yang butuh ≥16 GB RAM).
- **Simulcast + dynacast + adaptive stream**: video dikirim dalam beberapa lapisan; lapisan yang tidak ditonton tidak dikirim, dan tiap peserta menerima resolusi sesuai ukuran ubin di layarnya. Video peserta yang tidak tampil di halaman ubin tidak dilanggan sama sekali.
- **Chat, whiteboard, catatan, polling, angkat tangan lewat data channel** — tidak melewati server aplikasi.
- **Rekaman** memakai Egress (2–6 core per rekaman berjalan); jalankan di server terpisah bila sering merekam banyak kelas bersamaan. File hanya singgah sementara lalu diunggah ke Google Drive.
- **PDF dirender di browser** (pdf.js) — server cuma menyimpan file.
- **Transkripsi di browser pembicara** (Web Speech API): tiap orang hanya mengenali mikrofonnya sendiri, sehingga nama pembicara selalu tepat tanpa proses pemisahan suara; server hanya menerima teks final (beberapa ratus byte per kalimat).
- **Server aplikasi tanpa dependensi runtime**: hanya modul bawaan Node.js 22 (`http`, `crypto`, `node:sqlite`). Tidak perlu `npm install` di server, tanpa database terpisah, tanpa Redis.
- Aset statis di-minify dan **dipra-kompresi (brotli/gzip) saat build**, di-cache dengan nama berhash. JS halaman ruang ≈ 21 KB (br) + pustaka WebRTC yang dimuat sekali.
- Mode **hemat data** & **hanya mendengar** untuk mahasiswa dengan sinyal lemah.

Perkiraan kapasitas (1 server 4 vCPU / 8 GB, uplink 1 Gbps): ±10–15 kelas paralel × 40 mahasiswa dengan 2–4 kamera aktif, atau seminar 300 peserta dengan 1–2 kamera pembicara. Bandwidth adalah batas utama, bukan CPU.

## Keamanan

- Password akun: **scrypt** (salt acak), perbandingan waktu-konstan, penguncian akun 15 menit setelah 10 gagal login, respons seragam untuk email tak terdaftar.
- Sesi: token acak 256-bit di cookie `HttpOnly; SameSite=Lax; Secure` (prefix `__Host-` di production), hanya hash-nya yang disimpan di database; ganti password mencabut semua sesi lain.
- **CSRF**: token per sesi + pemeriksaan header `Origin` untuk semua permintaan yang mengubah data.
- **Rate limit** (memori) untuk login, daftar, join room (anti tebak password), unggah, dan API umum.
- Header keamanan: CSP ketat (tanpa skrip inline, tanpa CDN), `X-Frame-Options: DENY`, HSTS, `Permissions-Policy`, `nosniff`, COOP/CORP.
- **Super-admin** (`ADMIN_EMAIL`): perannya dipaksa ulang setiap server start, dan tidak bisa diturunkan, dinonaktifkan, atau di-reset passwordnya lewat panel — sehingga akses admin tidak bisa hilang karena salah klik atau admin lain yang nakal. Admin juga tidak bisa mengubah peran/status akunnya sendiri.
- Menonaktifkan akun langsung mencabut seluruh sesinya di semua perangkat; reset password oleh admin juga memaksa login ulang.
- Room: kode acak (±10¹⁴ kombinasi), password room terenkripsi AES-256-GCM, link moderator & peserta dengan kunci acak terpisah (bisa dibuat ulang), opsi khusus pengguna login, event hanya untuk peserta terdaftar.
- **Peran ditandatangani server**: peran (moderator/peserta) disimpan di token LiveKit sebagai atribut yang tidak bisa diubah peserta. Semua aksi moderator dieksekusi di server. Lock mikrofon/kamera/berbagi layar ditegakkan oleh izin publish di SFU; pesan data dari peserta yang dikunci diabaikan oleh klien lain.
- Keluarkan & blokir (24 jam) berdasarkan akun atau perangkat. Token media berumur **10 menit** (diperbarui otomatis oleh LiveKit selama terhubung); halaman ruang selalu meminta token baru ke server, dan webhook LiveKit mengeluarkan siapa pun yang mencoba masuk memakai token lama milik peserta yang diblokir. Saat peserta tersambung ulang, peran dan izinnya disamakan lagi dengan data server.
- Percobaan password room yang salah juga dibatasi **per room** (dari semua IP), sehingga tebakan dari banyak IP/botnet tetap tertahan.
- Peserta tanpa akun ditandai **"Tamu (tanpa akun)"** di daftar pengguna agar tidak bisa menyamar sebagai dosen.
- Kursi peserta (sesi meeting) disimpan ter-hash di database, sehingga restart server tidak memutus hak moderator.
- Unggahan: hanya PDF (dicek *magic bytes*), batas ukuran, nama file acak, disajikan dengan `Content-Disposition: attachment` + CSP `sandbox`, hanya untuk peserta room.
- Media terenkripsi di jalur (DTLS-SRTP wajib di WebRTC), seluruh situs lewat HTTPS. Webhook LiveKit diverifikasi tanda tangannya.
- Konten pengguna selalu dirender sebagai teks (tanpa `innerHTML`), ekspor CSV terlindung dari *CSV injection*.

**Webhook LiveKit wajib aktif** (`deploy/livekit.template.yaml` → `webhook.urls`) karena dipakai untuk penegakan blokir, sinkronisasi izin, dan kehadiran/sertifikat.

## Instalasi (Docker — direkomendasikan)

Kebutuhan: server Linux dengan IP publik, Docker + Docker Compose, dua subdomain yang mengarah ke server, misalnya `meet.uika-bogor.ac.id` dan `media.meet.uika-bogor.ac.id`.

```bash
# 1. Salin folder proyek ke server, lalu:
sh scripts/gen-env.sh meet.uika-bogor.ac.id media.meet.uika-bogor.ac.id
nano .env                      # cek APP_NAME, CAMPUS_NAME, ALLOWED_EMAIL_DOMAINS

# 2. Jalankan
docker compose -f deploy/docker-compose.yml --env-file .env up -d --build
```

### Konfigurasi container: template vs. hasil generate

Berkas yang dibaca container **berisi rahasia**, jadi tidak boleh dilacak git. Pemisahannya:

| Berkas | Dilacak git | Isi |
| --- | --- | --- |
| `deploy/livekit.template.yaml`, `deploy/egress.template.yaml` | ya | placeholder `__LIVEKIT_API_SECRET__`, `__NODE_IP__`, … |
| `deploy/livekit.generated.yaml`, `deploy/egress.generated.yaml` | tidak (`.gitignore`) | rahasia asli; inilah yang di-mount ke container |

`scripts/gen-env.sh` memanggil `scripts/render-config.sh` untuk membuat berkas hasil generate.

> **Setelah setiap `git pull`** (atau setiap mengubah `.env`), jalankan ulang:
>
> ```bash
> sh scripts/render-config.sh
> docker compose -f deploy/docker-compose.yml --env-file .env up -d
> ```
>
> Skrip ini aman diulang: mengisi rahasia + `rtc.node_ip`, menolak jalan bila ada placeholder
> yang belum terisi, dan menyamakan kepemilikan berkas dengan uid di dalam container
> (Egress berjalan non-root — tanpa ini ia gagal start dengan `permission denied`).
>
> Karena `git pull` hanya menyentuh template, konfigurasi yang sedang dipakai container
> tidak pernah tertimpa.

Buka firewall: **TCP 80, 443, 7881**, **UDP 443, 7882, 3478, 30000–31000** (relay TURN).
Port 3000, 6379, 7880, 8081 cukup lokal (jangan dibuka).

> **Server di belakang NAT** (IP lokal 10.x/172.x/192.168.x): semua port di atas harus
> *di-forward* dari IP publik ke server, dan `NODE_IP` di `.env` harus berisi
> **IP masuk** (IP pada record A domain). Pada banyak jaringan kampus IP keluar berbeda dengan
> IP masuk, sehingga deteksi otomatis LiveKit salah — lihat bagian troubleshooting di bawah.

**Google Drive untuk rekaman** (sekali saja):
1. [console.cloud.google.com](https://console.cloud.google.com) → buat proyek → aktifkan **Google Drive API**.
2. *OAuth consent screen*: pilih **Internal** bila kampus memakai Google Workspace; bila *External*, ubah status ke **In production** (status *Testing* membuat izin kedaluwarsa tiap 7 hari).
3. *Credentials* → *OAuth client ID* → **Web application**, Redirect URI `https://<domain>/api/admin/gdrive/callback`.
4. Isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GDRIVE_FOLDER_ID` di `.env`, restart aplikasi.
5. Login sebagai admin → **Dasbor → Integrasi → Hubungkan Google Drive** dengan akun yang punya akses **Editor** ke folder tujuan.

Google tidak menerima unggahan anonim walaupun folder dibagikan publik; file tersimpan atas nama dan kuota akun yang dihubungkan.

3. Buka `https://meet.uika-bogor.ac.id`, **daftar akun pertama** (otomatis admin), lalu buat meeting.

### Terjemahan transkrip di server (opsional)

Chrome/Edge desktop menerjemahkan transkrip di perangkat masing-masing tanpa server. Peserta
di HP, Firefox, atau Safari tidak punya penerjemah bawaan — untuk mereka, sediakan
LibreTranslate sebagai cadangan:

```bash
docker compose -f deploy/docker-compose.yml --env-file .env --profile translate up -d
```

Tunggu sampai siap, lalu uji:

```bash
curl -s http://127.0.0.1:5000/languages                       # harus memuat en dan id
curl -s -X POST http://127.0.0.1:5000/translate -H 'Content-Type: application/json'   -d '{"q":"selamat pagi","source":"id","target":"en","format":"text"}'
```

Setelah terbukti jalan, isi `TRANSLATE_URL=http://127.0.0.1:5000` di `.env` lalu:

```bash
docker compose -f deploy/docker-compose.yml --env-file .env up -d --force-recreate app
```

`--force-recreate` perlu karena perubahan `.env` saja tidak selalu dianggap compose sebagai
perubahan konfigurasi.

> **`LT_UPDATE_MODELS` sengaja `"false"`.** Bila `"true"`, LibreTranslate menghubungi
> repositori model setiap start. Pada jaringan yang tidak bisa menjangkau domain itu,
> prosesnya **menggantung tanpa timeout** — layanan tidak pernah siap meski model sudah
> ada di volume. Gejalanya: log berhenti di `Booting...`, CPU 0%, dan tidak ada yang
> mendengarkan di port 5000. Perbarui model secara sengaja saja bila memang perlu.

> **Layanan ini memakai Docker profile.** `docker compose up -d` biasa tidak akan
> menjalankannya, tetapi juga tidak menghentikan yang sudah jalan — jadi alur deploy rutin
> aman. Hindari `--remove-orphans`: perilakunya terhadap layanan berprofil tidak konsisten
> antar versi compose dan bisa menghapus container ini.

### SSO E-Portal UIKA (opsional)

Isi empat nilai di `.env` lalu buat ulang container `app`:

```env
SSO_BASE_URL=https://eportal.uika-bogor.ac.id/eportal-api
SSO_CLIENT_ID=<dari admin E-Portal>
SSO_CLIENT_SECRET=<dari admin E-Portal>
SSO_APP_MODULE_ID=19
```

```bash
docker compose -f deploy/docker-compose.yml --env-file .env up -d --force-recreate app
curl -s http://127.0.0.1:3000/api/sso/status      # {"enabled":true}
```

Kosongkan salah satunya dan SSO otomatis mati — aplikasi tetap berjalan penuh dengan login lokal.

**Alurnya hanya dari E-Portal.** Pengguna mengklik modul Meet di dasbor E-Portal; tidak ada
tombol "login dengan E-Portal" di halaman kita, karena E-Portal tidak menyediakan cara bagi
aplikasi lain untuk memulai alur login.

Token dari E-Portal ditandatangani **HS256 dengan rahasia milik mereka**. Memverifikasinya
secara lokal berarti kita harus memegang rahasia itu — dan siapa pun yang memegangnya bisa
menerbitkan token untuk pengguna mana pun di **seluruh** aplikasi SSO. Karena itu kita selalu
menukarnya lewat `/api/sso/introspect`, tidak pernah mendekode sendiri.

#### Bila server tidak bisa menjangkau E-Portal (NAT kampus)

Gejalanya: login dari E-Portal berakhir di `/login?sso=down`, dan log menunjukkan

```
[sso] introspect tidak terjangkau: The operation was aborted due to timeout
```

Penyebabnya bukan kredensial, melainkan jaringan: `eportal.uika-bogor.ac.id` mengarah ke IP
publik kampus, sedangkan server Meet berada di balik NAT kampus yang sama dan tidak bisa
keluar-masuk ke IP publik itu (*hairpin*). Server Meet harus menjangkaunya lewat IP lokal.

Cari IP lokal E-Portal (jalankan **di server E-Portal**):

```bash
ip -4 addr show | grep -w inet          # mis. 172.16.18.141/24
```

Lalu isi di `.env` server Meet:

```env
SSO_HOST_MAP=eportal.uika-bogor.ac.id:172.16.18.141
```

```bash
docker compose -f deploy/docker-compose.yml --env-file .env up -d --force-recreate app
```

**Nama domainnya sengaja dipertahankan, bukan diganti IP telanjang di `SSO_BASE_URL`.**
E-Portal berada di belakang `nginx-waf` yang memilih situs berdasarkan header `Host`;
mengakses lewat IP akan ditolak. Mempertahankan nama domain juga menjaga SNI dan validasi
sertifikat TLS tetap benar — jadi lalu lintasnya tetap terenkripsi, hanya DNS-nya yang
dilewati.

Catatan pemeliharaan: ini memintas DNS, jadi bila IP lokal E-Portal berubah, SSO akan mati
dengan gejala `sso=down` yang sama. Perbaikan yang lebih benar adalah meminta tim IT membuka
jalur server-ke-server atau menyediakan DNS internal; `SSO_HOST_MAP` adalah penambal
sementara yang sengaja dicatat di sini agar tidak jadi misteri di kemudian hari.

#### Login SSO dari aplikasi Android

Aplikasi mobile memakai jalurnya sendiri karena alur web berakhir sebagai cookie, sedangkan
aplikasi tidak punya cookie jar yang bisa diandalkan. Layar masuk menampilkan dua tab:
**Akun UIKA Meet** dan **E-Portal**.

Tiga langkah, semuanya mengikuti kontrak E-Portal yang sudah ada:

| | |
| --- | --- |
| 1 | Aplikasi `POST {SSO_BASE_URL}/api/auth/login` &rarr; JWT E-Portal |
| 2 | `GET {SSO_BASE_URL}/api/my-modules/{SSO_APP_MODULE_ID}/roles` &rarr; jabatan pengguna |
| 3 | `GET {SSO_BASE_URL}/api/sso/redirect?target_url=…` &rarr; token ber-scope (umur 2 menit) |

Token ber-scope itu dikirim ke `POST /api/sso/app-exchange` (wajib menyertakan header
`X-Client: uika-meet-app…`), yang **mengintrospeksinya kembali ke E-Portal** persis seperti
alur web lalu membuat sesi aplikasi. Tidak ada token E-Portal yang pernah didekode secara
lokal.

Bila pengguna punya lebih dari satu jabatan, aplikasi menampilkan pemilihnya; bila hanya
satu, langkah itu dilewati.

Alamat E-Portal tidak dipatok di kode aplikasi &mdash; server mengirimkannya lewat
`/api/me` sebagai `app.sso = { baseUrl, moduleId }`, dan bernilai `null` ketika SSO mati.

> **Catatan keamanan: password E-Portal melewati kode aplikasi.** Ini konsekuensi yang
> disadari dari memilih form native ketimbang membuka browser. Yang dijaga: password
> dikirim **langsung dari aplikasi ke E-Portal**, tidak pernah melewati server UIKA Meet,
> dan tidak pernah disimpan di perangkat &mdash; JWT E-Portal pun hanya hidup di memori
> selama proses login. Yang tersimpan di penyimpanan aman hanyalah token sesi UIKA Meet.
>
> Bila suatu saat ingin password tidak lagi melewati aplikasi, alurnya diganti menjadi
> membuka halaman login E-Portal di browser dalam-aplikasi lalu mengembalikan sesi lewat
> App Link &mdash; infrastrukturnya (`assetlinks.json`) sudah tersedia.

#### Siapa boleh membuat meeting & event

Dosen, staf, dan admin selalu boleh. Dua kategori lain diatur lewat **Panel Admin → Pengaturan**:

| Kategori | Dikenali dari | Bawaan |
| --- | --- | --- |
| Mahasiswa & peran belum ditentukan | `institutional_role` = `mahasiswa` atau `user` | menyala |
| Pendaftar luar | akun tanpa `sso_id` | menyala |

Masing-masing punya saklar terpisah untuk meeting dan event. Bawaannya menyala supaya
mengaktifkan SSO tidak diam-diam mencabut hak siapa pun.

Peran `admin` di E-Portal otomatis menjadi admin UIKA Meet, dan disesuaikan ulang setiap
login — pencabutan di E-Portal langsung berlaku di sini. Akun `ADMIN_EMAIL` tidak pernah
diturunkan oleh SSO.

#### Catatan risiko: penautan akun

Saat identitas E-Portal pertama kali masuk, ia ditautkan otomatis ke akun lokal yang emailnya
sama, dan **password lokal akun itu sengaja dibiarkan aktif** (keputusan pemilik produk).

Konsekuensinya: pendaftaran lokal tidak memverifikasi email, sehingga seseorang bisa
mendaftar lebih dulu memakai email staf, lalu ketika pemilik aslinya masuk lewat E-Portal,
identitas itu menempel ke akun yang passwordnya dipegang si pendaftar. Bila akun tersebut
berperan `admin` di E-Portal, ia juga menjadi admin UIKA Meet.

Pengamannya: **Panel Admin → Pengguna** menandai akun semacam itu dengan label
**"Dua jalur"** (punya password lokal *dan* tautan E-Portal), sehingga admin bisa
memeriksanya. Bila ingin menutup celahnya sepenuhnya, pilihannya: larang pendaftaran lokal
dengan email `@uika-bogor.ac.id`, atau matikan password lokal pada akun yang tertaut SSO.

## Mengatasi "Gagal terhubung ke server media"

Halaman ruang terbuka dan spinner *Menghubungkan ke meeting…* berputar lalu gagal → halaman aplikasi
(port 443) sudah benar, yang gagal adalah jalur **media** ke LiveKit. Jalankan di server:

```bash
sh scripts/diagnose.sh
```

Skrip memeriksa berurutan penyebab tersering:

1. **Record DNS `MEDIA_DOMAIN` belum dibuat.** Subdomain media (mis. `media.meet.uika-bogor.ac.id`)
   harus punya record A ke IP server, terpisah dari domain aplikasi. Tanpa itu Caddy gagal menerbitkan
   sertifikat dan `wss://` dari browser langsung putus.
2. **IP yang diumumkan LiveKit salah (paling sering di jaringan kampus).** LiveKit menaruh
   `rtc.node_ip` di kandidat ICE yang dikirim ke browser. Pada server di belakang NAT, IP **keluar**
   (yang dideteksi STUN) sering berbeda dari IP **masuk** (record A domain) — browser lalu mencoba
   alamat yang tidak bisa dihubungi dan gagal setelah beberapa puluh detik. Bandingkan baris `nodeIP`
   pada `docker compose logs livekit` dengan `dig +short $APP_DOMAIN`; bila berbeda, set
   `NODE_IP=<IP masuk>` di `.env`, jalankan `sh scripts/render-config.sh`, lalu `docker compose restart livekit`.
3. **Firewall / NAT menutup port media.** Forward **TCP 7881** dan **UDP 7882, 3478, 30000–31000**
   dari IP publik ke server, dan buka juga di `ufw`/`firewalld` bila aktif. Hanya 80/443 yang terbuka =
   signaling jalan tetapi ICE tidak pernah tersambung — gejalanya sama.
4. **`LIVEKIT_PUBLIC_URL` tidak sama dengan `wss://$MEDIA_DOMAIN`**, atau `deploy/*.generated.yaml`
   belum dibuat/masih berisi placeholder (jalankan `sh scripts/render-config.sh`).

### Rekaman gagal: `Start signal not received`

Gejala: rekaman tampak mulai lalu berhenti sendiri setelah ±20 detik, tidak ada file MP4, dan
`error` pada tabel `recordings` berbunyi *Start signal not received*.

Egress menjalankan Chrome **di dalam server yang sama** dan menyambung ke LiveKit seperti peserta
biasa. Bila `rtc.node_ip` hanya berisi IP publik dan NAT tidak mendukung *hairpin*, Chrome itu tidak
bisa menghubungi IP publik servernya sendiri → ICE gagal → halaman perekam melempar error dan
memanggil `END_RECORDING` sebelum sempat mengirim `START_RECORDING`.

Buktinya terlihat di log LiveKit — cari baris `removing participant without connection` untuk
peserta ber-identity `EG_...`:

```
publisherCandidates: [udp4 host <IP-PUBLIK>:7882, tcp4 host <IP-PUBLIK>:7881]
connectionType: "unknown"   sessionDuration: "0s"
```

Perbaikannya ada di `deploy/livekit.template.yaml` (sudah menjadi bawaan): `rtc.advertise_internal_ip: true`,
sehingga LiveKit mengumumkan IP internal server berdampingan dengan IP publik.

### Egress crash-loop: `open /etc/egress.yaml: permission denied`

Konfigurasi berisi rahasia dibuat `chmod 600`, tetapi container Egress membacanya sebagai
**pengguna non-root** (uid 1001 pada image resmi). Bila berkas itu dimiliki root, Egress gagal start
berulang kali. `scripts/render-config.sh` sudah menyamakan kepemilikan dengan uid di dalam
container; bila berkas pernah di-`chmod`/`chown` manual, cukup jalankan ulang:

```bash
sh scripts/render-config.sh
docker compose -f deploy/docker-compose.yml --env-file .env restart egress
```

Bila firewall kampus benar-benar hanya mengizinkan 443, satu-satunya jalan adalah TURN/TLS
(lihat catatan di bawah) — menambah port lain tidak akan membantu.

> Jaringan kampus/kantor yang sangat ketat (hanya port 443): aktifkan TURN/TLS LiveKit dengan subdomain dan sertifikat tersendiri (`turn.tls_port: 5349` + `turn.domain` + `cert_file/key_file`), lihat dokumentasi LiveKit "Deploying → Firewall".

## Server yang direkomendasikan & kapasitas (perkiraan)

| Paket | Spesifikasi | Perkiraan peserta serentak* | Rekaman bersamaan |
| --- | --- | --- | --- |
| Uji coba | 8 vCPU, 16 GB RAM, 100 GB SSD, 500 Mbps | ±250 | 1 |
| **Disarankan** | **16 vCPU, 32 GB RAM, 200 GB NVMe, 1 Gbps simetris** | **±800 mode kuliah · ±500 berbagi layar · ±300 rapat semua kamera** | **2–3** |
| Besar | 2 server: media 16 vCPU + Egress 16 vCPU, 1–10 Gbps | ±1.500+ | 4–5 |

\*Angka perkiraan berdasarkan bandwidth per penonton: ±0,25 Mbps (slide PDF + 1 kamera dosen), ±1,3 Mbps (berbagi layar 1080p), ±2 Mbps (galeri banyak kamera), dengan cadangan 30%. Ukur sebelum peluncuran dengan `lk load-test` (LiveKit CLI). Satu room dibatasi 300 peserta secara bawaan (`MAX_PARTICIPANTS`).

## Instalasi tanpa Docker

1. Pasang **Node.js ≥ 22.13** dan unduh binary **livekit-server** (GitHub `livekit/livekit`, rilis).
2. Salin proyek ke `/opt/kampusmeet`, buat `.env` dengan `scripts/gen-env.sh`.
3. Jalankan `sh scripts/render-config.sh`, lalu LiveKit: `livekit-server --config deploy/livekit.generated.yaml`.
4. Jalankan aplikasi: salin `deploy/kampusmeet.service` ke `/etc/systemd/system/`, lalu `systemctl enable --now kampusmeet`.
5. Pasang reverse proxy HTTPS (Caddy/Nginx) untuk kedua domain seperti `deploy/Caddyfile`.

Folder `public/` sudah berisi hasil build; server tidak memerlukan `npm install`.

## Pengembangan

```bash
npm install                 # hanya alat build (esbuild, livekit-client, pdf.js, ikon)
npm run build               # src/ → public/
livekit-server --config deploy/livekit.dev.yaml
npm run dev                 # http://localhost:3000
```

Struktur:
```
server/        index.js (router), auth.js, rooms.js (join, moderator, presentasi, webhook), events.js, admin.js (panel admin), livekit.js, db.js, security.js
src/html/      templat halaman + partial (navbar, footer, ilustrasi)
src/pages/     skrip tiap halaman situs
src/room/      ruang meeting: main, media (video/audio), panels (pengguna/chat/catatan/polling), presentation (PDF+whiteboard), controls, recorder, processors
src/css/       site.css, room.css
scripts/       build.mjs, gen-env.sh, fetch-model.sh
deploy/        docker-compose.yml, Caddyfile, *.template.yaml (sumber konfigurasi container), systemd
```

## Catatan & batasan

- **Terjemahan di Safari & Firefox.** Kedua browser ini tidak punya penerjemah bawaan (Translator API hanya ada di Chrome/Edge; Mozilla menolak API ini, WebKit belum bersikap). Peserta Safari/Firefox tetap menerima terjemahan yang dibagikan pembicara/moderator yang memakai Chrome, Edge, atau aplikasi HP. Agar selalu tersedia, aktifkan server terjemahan kampus (LibreTranslate, sudah ada di `docker-compose.yml`): `docker compose -f deploy/docker-compose.yml --profile translate --env-file .env up -d`, isi `TRANSLATE_URL=http://127.0.0.1:5000`, restart aplikasi. Server menerjemahkan setiap kalimat **sekali** lalu membagikannya ke semua peserta. Statusnya terlihat di Dasbor → Integrasi. Panel transkrip kini dwibahasa: kalimat yang sudah berbahasa tujuan tetap disertai terjemahan lawannya.
- **Transkripsi** memerlukan Chrome/Edge (desktop/Android) atau Safari di perangkat **pembicara**; peserta dengan browser lain tetap bisa membaca transkrip, tetapi ucapannya tidak tercatat. Di Chrome, audio pembicara diproses oleh layanan pengenal suara Google kecuali paket bahasa di perangkat tersedia (Chrome versi baru, dipakai otomatis). Setiap pembicara memilih satu bahasa (Indonesia atau English); kalimat campuran dikenali sesuai bahasa yang dipilih. Bila kampus mewajibkan audio tidak keluar dari server sendiri, fitur ini dapat diganti dengan server Whisper (butuh GPU) — tidak disertakan karena berat.

- Dokumen Word/PowerPoint perlu disimpan sebagai **PDF** dulu (konversi Office di server sengaja tidak dipakai karena berat).
- Latar virtual memakai model MediaPipe yang diunduh browser dari Google; untuk host sendiri jalankan `scripts/fetch-model.sh` dan set `SEGMENTER_MODEL_URL`.
- Rekaman tersimpan di komputer moderator (Chrome/Edge). Bila butuh rekaman otomatis di server, tambahkan LiveKit Egress (memerlukan server terpisah karena berat).
- Data tersimpan di `data/` (SQLite + file presentasi). Cadangkan folder ini secara berkala.
