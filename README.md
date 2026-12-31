# CVForge — Automatic Professional & AI CV Builder

**CVForge** adalah aplikasi web pembuat Curriculum Vitae (CV) otomatis berbasis React, TypeScript, Vite, dan Tailwind CSS dengan fitur formulir terstruktur, **AI Auto CV Generator**, 7 template A4 dengan variasi *With Photo* / *Without Photo*, *Live Preview* multi-halaman real-time, serta ekspor PDF & PNG.

## Fitur Utama

- **Formulir Terstruktur 8 Bagian (Opsional & Fleksibel)**: Informasi Pribadi (+ foto profil opsional), Pendidikan, Pengalaman Kerja, Organisasi & Kepemimpinan, Proyek & Portofolio, Skills (5 sub-kategori), Prestasi & Sertifikasi, dan Pengalaman Tambahan. Bagian kosong tidak dimunculkan pada CV.
- **7 Template CV A4**: *Modern Professional*, *ATS Friendly*, *Executive Professional*, *Modern Two Column*, *Balanced Executive Grid*, *Academic & Research*, dan *Creative & Technology* — masing-masing mendukung mode *With Photo* dan *Without Photo*.
- **Live CV Editor & Multi-Page A4 Pagination**: Ubah template, warna aksen, jenis & ukuran font, jarak antarbagian, bahasa header (`ID` / `EN`), serta urutan & visibilitas bagian dengan pembaruan pratinjau seketika.
- **AI Auto CV Generator**: Ubah cerita naratif menjadi data CV terstruktur via backend `/api/generate-cv` (mendukung Groq, Google Gemini, & OpenAI melalui abstraksi provider + validasi skema Zod, serta *Smart Parser* demo lokal bila API Key belum tersedia).
- **Ekspor PDF & PNG**: Unduh PDF ukuran A4 multi-halaman (`jsPDF`), gambar PNG resolusi tinggi per halaman maupun seluruh halaman dalam ZIP (`html-to-image` & `JSZip`), serta cetak PDF vektor browser.
- **Privasi & LocalStorage**: Data formulir tersimpan lokal di browser (`localStorage`) dan tidak dikirim ke server tanpa persetujuan pengguna.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Untuk mengaktifkan AI Auto CV Generator menggunakan LLM API:

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi `AI_PROVIDER` (`groq`, `gemini`, atau `openai`) dan API Key (`GROQ_API_KEY`, `GEMINI_API_KEY`, atau `OPENAI_API_KEY`) pada `.env`.
3. Jalankan ulang `npm run dev`.
