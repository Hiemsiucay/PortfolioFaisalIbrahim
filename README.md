# Faisal Ibrahim — Portfolio

Portfolio statis sederhana dan profesional untuk Faisal Ibrahim (Abim), textile & graphic designer.

## Struktur folder

```
myweb/
├── index.html                  # Halaman utama (struktur konten)
├── dev.py / dev.bat            # Server preview lokal + auto buka browser
├── .vscode/                    # Konfigurasi Kiro / VS Code
│   ├── extensions.json         # Rekomendasi ekstensi Live Preview
│   ├── settings.json           # Default preview = index.html
│   └── tasks.json              # Task "Preview Portfolio (localhost)"
├── assets/
│   ├── css/
│   │   └── style.css           # Design system & seluruh gaya visual
│   ├── js/
│   │   └── main.js             # Interaksi: tema, menu, reveal, lightbox, dll.
│   ├── icons/                  # Ikon software/app (SVG lokal, ringan)
│   │   ├── illustrator.svg
│   │   ├── photoshop.svg
│   │   ├── after-effects.svg
│   │   ├── coreldraw.svg
│   │   ├── capcut.svg
│   │   ├── figma.svg
│   │   ├── canva.svg
│   │   ├── excel.svg
│   │   ├── powerpoint.svg
│   │   ├── word.svg
│   │   ├── whatsapp.svg
│   │   ├── instagram.svg
│   │   ├── email.svg
│   │   └── brand-mark.svg       # Logo FI (navbar + favicon, edit di sini)
│   └── img/                    # Footage / gambar hasil ekstraksi base64
│       ├── portfolio/          # Foto profil
│       ├── inspiration/        # Aset referensi & moodboard
│       ├── patterns/           # Seamless pattern (12–18)
│       ├── scarves/            # Layout scarf + colorway
│       └── production/         # Pola potongan garment
```

## Cara melihat preview (penting)

`README.md` bisa langsung tampil di editor karena Markdown dirender **internal** oleh Kiro/VS Code. `index.html` tidak sama: ia memuat CSS, JS, gambar, dan ikon dari folder lain. Preview bawaan editor biasanya berjalan di sandbox `file://` yang memblokir file-file tersebut, sehingga tampilannya bisa kosong atau tidak ter-update.

Gunakan salah satu cara ini:

### Cara paling mudah
Klik **2x** `dev.bat`. Server lokal akan jalan dan browser otomatis membuka:

```
http://127.0.0.1:8000/index.html
```

Setiap kali menyimpan perubahan, cukup refresh browser (atau aktifkan auto-refresh ekstensi Live Preview).

### Lewat Kiro / VS Code
1. Install ekstensi **Live Preview** (Microsoft) — sudah direkomendasikan di `.vscode/extensions.json`.
2. Klik kanan `index.html` → **Show Preview**, atau jalankan task **Preview Portfolio (localhost)** lewat `Ctrl+Shift+B`.
3. `.vscode/settings.json` sudah mengarahkan default preview ke `/index.html`.

### Manual
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

> Catatan: `dev.py` juga menyediakan `/health` (deteksi server oleh Kiro/Live Preview) dan `/v1/models` (probe internal Kiro, diberi jawaban kosong). Keduanya bukan aset website, tapi jangan dihapus agar log preview tetap bersih.

> Catatan lain: `main.js` sudah ditahan dengan aman jika `localStorage` diblokir oleh sandbox preview, jadi halaman tetap tampil walau dipreview langsung dari editor.

## Catatan pengembangan

- **Desain baru:** minimal editorial — palet netral, satu aksen biru profesional (`--accent: #2457d6`; dark `#8aa8ff`), skala spasi 8px, radius kecil (6–10px), dan garis hairline sebagai pemisah. Tidak lagi memakai kartu tebal/halo. Semua token ada di bagian atas `assets/css/style.css`.
- **Hero:** `.hero-grid` tetap editorial tapi lebih bersih — indeks, status "tersedia", headline dua baris (baris kedua italic), role, tag dengan pemisah titik, CTA solid + link garis bawah, foto dalam frame tipis berlabel `Fig. 01`, dan petunjuk scroll.
- **Hierarki karya di `#work`:** tiap langkah memakai pola `label (kiri) | karya (kanan)` dengan garis bawah tipis. `01` tetap strip referensi yang diredupkan; `02`/`03` jadi fokus lewat tipografi + kerapian grid, bukan panel berbayang; `04` menutup alur. Seamless `1:1.2` (4 swatch), scarf `4:3`, produksi `1.4`.
- **Interaksi (UI/UX):** progress bar scroll 2px, navbar menyusut saat scroll, reveal bertahap (stagger) untuk galeri/timeline/tools, counter dengan easing, underline nav aktif, tombol magnetis halus di desktop, colorway scarf dengan `aria-pressed`, lightbox dengan focus trap + Escape, dan feedback status pada form kontak. Semua diam otomatis untuk `prefers-reduced-motion`.
- **Gambar:** semua footage sudah berupa file nyata di `assets/img/`, bukan lagi base64 di dalam HTML. Cukup timpa file dengan nama yang sama untuk mengganti gambar.
- **Ikon:** SVG lokal di `assets/icons/`. Ikon CorelDRAW, After Effects, dan WhatsApp memakai path resmi dari **Simple Icons (CC0)**; CapCut dari **SVG Repo / Lawnicons (Apache-2.0)**. Ikon lain dibuat manual dengan gaya yang seragam.
- **Logo FI:** diedit dari satu file saja — `assets/icons/brand-mark.svg`. File yang sama dipakai sebagai logo navbar **dan** favicon, jadi cukup ganti teks/warna di file itu.
- **Tema:** tombol `◐` menyimpan pilihan tema di `localStorage` (aman jika diblokir preview); mengikuti preferensi sistem jika belum ada pilihan. State tombol juga tersinkron via `aria-pressed`.
- **Form kontak:** membuka aplikasi email dengan isi pesan yang sudah terisi (mailto), tanpa backend. Jika email tidak terbuka, muncul fallback untuk menghubungi via WhatsApp.
