# UIKA Meet — Aplikasi Android

Aplikasi Android (React Native + Expo SDK 58) untuk UIKA Meet. Aplikasi ini memakai server, akun, room, dan event yang sama dengan versi web.

## Fitur

- **Tampilan ala Zoom mobile**
  - Beranda dengan empat tombol besar: *Meeting Baru*, *Gabung*, *Jadwalkan*, dan *Jadwal Salat*.
  - Tab Meeting, Jadwal, Event, dan Akun.
- **Ruang meeting**
  - Tampilan pembicara; geser ke kiri untuk melihat galeri (4 peserta per halaman).
  - Kamera sendiri tampil kecil (PiP) di pojok layar.
  - Bilah bawah berisi Bisukan, Video, Peserta, Chat, dan Lainnya. Ketuk layar untuk menyembunyikan bilah.
  - Ganti kamera depan/belakang, dan pilih audio keluaran (speaker, earpiece, headset, atau Bluetooth).
  - Angkat tangan, reaksi, chat, dan daftar peserta.
  - **Presentasi & whiteboard**: geser ke halaman paling kiri. Slide PDF dan coretan whiteboard tampil sama seperti di web; tombol layar penuh bisa diperbesar dengan dua jari. Presenter/moderator bisa pindah slide dari HP.
  - **Berbagi layar HP** (moderator/presenter): *Lainnya → Bagikan layar HP*. Android menampilkan dialog izin terlebih dahulu.
  - **Mulai/Hentikan rekam** dan **Mulai/Hentikan transkripsi** untuk moderator di menu *Lainnya* (rekam di server hanya bila admin memakai `RECORDING_MODE=egress`).
  - Untuk moderator: bisukan semua, bisukan atau keluarkan peserta, dan akhiri meeting untuk semua.
  - Ruang kelompok (breakout): gabung ke ruang, kembali ke ruang utama, dan pindah otomatis bila dipindahkan moderator.
- **Transkripsi & terjemahan Indonesia ⇄ Inggris**
  - Lewat *Lainnya → Transkripsi & terjemahan*, pilih bahasa asal dan bahasa tujuan.
  - Ucapan Anda dikenali oleh pengenal suara Android, lalu diterjemahkan di perangkat dengan Google ML Kit (offline setelah model bahasa ±30 MB terunduh).
  - Teks langsung (CC) menampilkan teks asli beserta terjemahannya.
  - Transkrip tersimpan di server dan ikut masuk ke ekspor PDF/Word serta ke rekaman.
- **Pengingat azan 5 waktu** (wilayah Jakarta, WIB)
  - Notifikasi muncul tepat waktu walaupun aplikasi ditutup.
  - Disertai suara takbir pembuka azan, *"Allahu akbar, Allahu akbar"*.
  - Pengingat bisa dimatikan per waktu salat.
- **Tautan undangan langsung ke aplikasi**: `https://meet.uika-bogor.ac.id/j/...` dan `/r/...` terbuka di aplikasi.
- **Undangan**: tab *Undangan* (badge = jumlah undangan; merah bila room sudah dibuka) dan kartu *Undangan untuk Anda* di beranda. Ketuk undangan yang sudah dibuka → langsung masuk meeting (tanpa password event); yang belum dibuka → detail event + Google Calendar. Event yang Anda buat: tab Event → *Event saya* → *Kelola undangan* (cari pengguna, tambah/hapus, khusus undangan, kirim email + notifikasi).
- **Meeting Baru & Jadwalkan** menanyakan dulu *Pakai password?* (default tidak). Bila ya, password diketik/diacak dan terlihat di *Info meeting* bagi pembuat.
- **Buat & kelola event** (Event → *Event saya* → *Buat Event*): form lengkap termasuk logo sponsor (galeri, butuh izin foto), template sertifikat, ubah, hapus; di detail event: *Kelola undangan*, *Narasumber & sertifikat*, *Peserta & ulasan*, serta *Poster & bagikan*, *Desain sertifikat*, dan *Cetak sertifikat* yang membuka editor web di dalam aplikasi (WebView, sesi diteruskan otomatis lewat `/api/auth/handoff`). Butuh server dengan rute handoff (v16).
- **Kelola peran peserta di meeting** (moderator): Peserta → ketuk nama → Jadikan moderator / Jadikan peserta, Jadikan presenter, Sorot kamera, Bisukan, Turunkan tangan, Keluarkan, Keluarkan & blokir.
- **Beranda**: tombol cepat *Meeting Baru* (langsung, dengan pilihan password) dan *Buat Event*.
- **Rekaman & transkrip**: di detail room (Meeting Saya), kartu *Event saya*, dan detail event — unduh rekaman (Google Drive) dan transkrip tiap sesi (.txt; PDF/Word di versi web).
- Lencana **APT Unggul** (BAN-PT) di layar sambutan, beranda, dan Akun.
- **Fitri**: asisten virtual (*Tanya Fitri* di beranda atau Akun). Ketik/ketuk "Undangan saya" untuk daftar undangan + tautan gabung yang langsung membuka meeting di aplikasi.
- **Sertifikat saya** (Akun): sertifikat peserta dan narasumber; *Unduh PDF* menyimpan file PDF lewat browser HP (folder Download), *Bagikan* mengirim tautan verifikasi.
- **Push notification** undangan baru dan **pengingat 30 menit sebelum event** (butuh `google-services.json` dari Firebase, lihat di bawah). Tanpa Firebase, pengingat tetap muncul sebagai notifikasi lokal.
- **Tetap login** sampai menekan *Keluar*: token sesi disimpan di penyimpanan aman HP (bukan cookie) dan diperpanjang otomatis setiap aplikasi dipakai.
- **Bagikan poster event** (detail event → *Bagikan event*): pratinjau poster; *WhatsApp* dan *Facebook* mengirim keterangan + tautan `/p/...` (pratinjau bergambar poster); *Instagram* / *Kirim gambar* membagikan file PNG poster lewat lembar berbagi Android dan keterangannya otomatis disalin untuk ditempel; *Salin teks* menyalin keterangan.
- **Rating & ulasan event** (tidak wajib): setelah keluar dari meeting event, aplikasi menawarkan memberi rating; banner *Bagaimana event yang Anda ikuti?* di beranda; kartu *Rating & ulasan* di detail event (bintang event, bintang per narasumber, komentar, bisa diubah).
- **Pemberitahuan versi baru** bila admin mengunggah APK yang lebih baru di Panel Admin → Aplikasi Android.

## Firebase (push notification)

1. Firebase Console → *Add app* → Android, paket `id.ac.uikabogor.meet` → unduh `google-services.json`.
2. Build lokal: taruh file itu di folder `mobile/` (sudah di-.gitignore). GitHub Actions: simpan isinya sebagai secret `GOOGLE_SERVICES_JSON`.
3. Di server, isi `FCM_SERVICE_ACCOUNT_FILE` (akun layanan dari project Firebase yang sama) — lihat README utama.

## Versi

`app.config.js` memakai `version` dari `app.json` dan menaikkan `android.versionCode` dari variabel `APP_VERSION_CODE` (workflow GitHub mengisinya dengan nomor run), sehingga setiap APK baru dikenali Android sebagai pembaruan.

## ⚠️ Sebelum membangun: ganti suara azan

File `assets/sounds/azan_takbir.wav` saat ini berisi **bunyi lonceng sementara**, karena rekaman azan tidak bisa diunduh saat aplikasi dibuat. Ganti dengan potongan rekaman takbir pembuka azan:

1. Siapkan rekaman berdurasi ±10–20 detik yang hak pakainya dimiliki kampus, misalnya rekaman muazin masjid kampus.
2. Simpan dalam format **WAV**, dengan nama file **yang sama** (`azan_takbir.wav`).
3. Bangun ulang APK.

Suara ini dipakai untuk notifikasi saat aplikasi tertutup. Bila aplikasi sedang terbuka, yang diputar adalah rekaman yang diunggah admin di **Panel Admin → Notifikasi Azan** (versi web). Bila admin belum mengunggah rekaman, aplikasi memutar file bawaan.

## Membangun APK

Pilih salah satu cara berikut.

### A. GitHub Actions (tanpa memasang apa pun)

1. Unggah seluruh folder `kampusmeet` ke repositori GitHub.
2. Buka tab **Actions → Android APK → Run workflow**.
3. Setelah ±15–25 menit, unduh APK dari bagian **Artifacts**.

APK ini ditandatangani dengan kunci debug: cocok untuk dipasang langsung (sideload), tetapi tidak untuk Play Store.

Untuk Play Store, isi secret berikut di repositori: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, dan `ANDROID_KEY_PASSWORD`.

### B. EAS Build (layanan cloud Expo)

```bash
cd mobile
npm ci
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview      # APK
npx eas-cli@latest build -p android --profile production   # AAB untuk Play Store
```

### C. Android Studio di komputer sendiri

Butuh Node 22, JDK 17, dan Android SDK.

```bash
cd mobile
npm ci
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# hasil: android/app/build/outputs/apk/release/app-release.apk
```

Untuk mencoba langsung di ponsel lewat kabel USB: `npx expo run:android`.

> Aplikasi ini memakai modul native (LiveKit WebRTC, pengenal suara, ML Kit), jadi **tidak bisa dijalankan di Expo Go**. Gunakan APK hasil build atau *development build*.

## Pengaturan

- **Alamat server** bawaan: `https://meet.uika-bogor.ac.id`. Ubah di `app.json → expo.extra.defaultServer`, atau dari layar Masuk → *Pengaturan server*.
- **Domain tautan undangan**: `app.json → android.intentFilters`. Sesuaikan bila domain kampus berbeda.
- **Nama paket**: `id.ac.uikabogor.meet`.

## Catatan teknis

- **Pengenal suara.** Membutuhkan aplikasi Google, atau *Speech Recognition & Synthesis* di Android 13 ke atas. Pengenalan suara online membutuhkan internet; untuk offline, unduh paket bahasa di pengaturan Google.
- **Model terjemahan.** Model ML Kit diunduh otomatis saat terjemahan pertama kali dipakai (sekali per pasangan bahasa).
- **Pengingat azan tepat menit.** Di Android 14 ke atas, izinkan *Alarm & pengingat* untuk UIKA Meet di pengaturan aplikasi. Tanpa izin ini, notifikasi bisa terlambat beberapa menit.
- **Mikrofon bersamaan.** Transkripsi memakai pengenal suara Android bersamaan dengan mikrofon meeting. Ini sudah didukung di Android 10 ke atas, tetapi sebaiknya diuji di beberapa merek ponsel yang dipakai sivitas. Bila transkrip tidak muncul di ponsel tertentu, peserta tetap bisa membaca teks & terjemahan dari pembicara lain.
- **Presentasi/whiteboard** dirender oleh halaman `https://<server>/m/pres` (pdf.js) di dalam WebView (`react-native-webview`). Data slide & coretan diteruskan aplikasi lewat postMessage; kursi meeting tidak pernah masuk ke URL.
- **Berbagi layar** memakai MediaProjection dengan foreground service bawaan LiveKit (`enableScreenShareService` di `app.json`, izin `FOREGROUND_SERVICE_MEDIA_PROJECTION`).
- **App Links**: `intentFilters` memakai `autoVerify`. Isi `ANDROID_CERT_SHA256` di `.env` server dengan sidik jari sertifikat APK agar tautan langsung terbuka di aplikasi.

## Struktur

```
mobile/
├─ src/app/                 layar (Expo Router): beranda, gabung, jadwal, event, akun, jadwal salat, meeting
├─ src/lib/                 API, sesi meeting, useMeeting (LiveKit + protokol data), transkripsi, terjemahan, azan
├─ src/components/          komponen UI & ubin video
├─ modules/uika-translate/  modul native Kotlin: terjemahan ML Kit di perangkat
├─ assets/                  ikon, splash, suara azan
└─ web-preview/             shim untuk pratinjau tampilan di browser (tidak ikut ke APK)
```
