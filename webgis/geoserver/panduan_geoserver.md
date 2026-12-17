# Panduan Konfigurasi GeoServer SIGENTA

## 1. Informasi Umum

GeoServer digunakan untuk mengelola dan mempublikasikan data spasial yang berasal dari database PostgreSQL dengan ekstensi PostGIS. Pada proyek SIGENTA (Sistem Informasi Geografis Jalan Tergenang Surabaya Timur), GeoServer berfungsi sebagai penyedia layanan data spasial yang ditampilkan pada aplikasi WebGIS menggunakan Leaflet.

Informasi konfigurasi GeoServer yang digunakan:

| Komponen | Konfigurasi |
|---|---|
| Alamat GeoServer | `http://localhost:8080/geoserver` |
| Workspace | `tubes_sigweb` |
| Jenis Datastore | PostGIS |
| Layer Jalan | `v_jalan_filter` |
| Layer Wilayah | `wilayah` |
| Style Jalan | `warna_genangan` |

## 2. Persyaratan Sistem

Perangkat lunak yang diperlukan untuk menjalankan konfigurasi GeoServer SIGENTA:

- GeoServer.
- PostgreSQL.
- PostGIS.
- Browser untuk mengakses GeoServer.
- Data spasial yang digunakan dalam proyek SIGENTA.

Versi perangkat lunak mengikuti versi yang digunakan pada komputer pengembang dan perlu disesuaikan ketika melakukan instalasi ulang.

## 3. Konfigurasi Workspace

Workspace digunakan untuk mengelompokkan data dan layanan spasial dalam GeoServer.

Workspace yang digunakan dalam proyek SIGENTA adalah:

- Nama workspace: `tubes_sigweb`

Apabila menjalankan proyek pada instalasi GeoServer baru, buat workspace dengan nama tersebut melalui menu **Data → Workspaces → Add new workspace**.

## 4. Konfigurasi Datastore PostGIS

Datastore digunakan untuk menghubungkan GeoServer dengan database PostgreSQL yang memiliki ekstensi PostGIS.

Langkah konfigurasi:

1. Buka halaman administrasi GeoServer.
2. Pilih menu **Data → Stores**.
3. Klik **Add new Store**.
4. Pilih **PostGIS**.
5. Masukkan informasi koneksi database, meliputi:
   - Host: `localhost`
   - Port: `5432`
   - Database: disesuaikan dengan nama database SIGENTA.
   - Schema: disesuaikan dengan schema penyimpanan data.
   - User dan Password: disesuaikan dengan akun PostgreSQL pada komputer masing-masing.
6. Klik **Save** setelah koneksi berhasil dilakukan.

Catatan: Informasi password database tidak dicantumkan dalam dokumentasi ini untuk menjaga keamanan konfigurasi.

## 5. Konfigurasi dan Publikasi Layer

Setelah datastore berhasil terhubung, data spasial dapat dipublikasikan sebagai layer pada GeoServer.

Layer yang digunakan dalam proyek SIGENTA meliputi:

| Nama Layer | Fungsi |
|---|---|
| `v_jalan_filter` | Menampilkan data jalan dan informasi kelas genangan. |
| `wilayah` | Menampilkan batas wilayah administrasi yang digunakan dalam aplikasi. |

Langkah publikasi layer:

1. Buka menu **Data → Layers**.
2. Pilih **Add a new layer**.
3. Pilih datastore PostGIS yang telah dibuat.
4. Pilih layer yang akan dipublikasikan.
5. Atur sistem koordinat referensi (CRS) sesuai dengan data sumber.
6. Periksa bounding box berdasarkan data spasial.
7. Simpan konfigurasi layer.

## 6. Konfigurasi Sistem Koordinat (CRS)

Sistem koordinat digunakan untuk memastikan posisi data spasial ditampilkan secara tepat.

Pengaturan CRS pada GeoServer perlu disesuaikan dengan CRS asli data yang tersimpan di PostGIS. Apabila diperlukan, pengaturan deklarasi dan reproyeksi CRS dilakukan berdasarkan sistem koordinat sumber dan kebutuhan layanan peta.

Pastikan CRS yang digunakan pada layer sesuai dengan data sumber agar tidak terjadi pergeseran posisi objek pada peta.

## 7. Konfigurasi Style Peta

Pada proyek SIGENTA, style `warna_genangan` digunakan untuk membedakan tampilan jalan berdasarkan kelas genangan.

Style disimpan dalam format SLD (Styled Layer Descriptor) dengan nama file:

`warna_genangan.sld`

Pembagian warna kelas genangan:

| Kelas Genangan | Warna |
|---|---|
| Rendah | Kuning |
| Sedang | Oranye |
| Tidak Tergenang | Hijau |

Untuk memasang kembali style pada GeoServer:

1. Buka menu **Data → Styles**.
2. Klik **Add a new style**.
3. Masukkan nama `warna_genangan`.
4. Pilih workspace `tubes_sigweb` jika style akan dibuat khusus untuk workspace tersebut.
5. Unggah file `warna_genangan.sld`.
6. Klik **Validate** untuk memeriksa format SLD.
7. Klik **Save** apabila validasi berhasil.
8. Buka konfigurasi layer `v_jalan_filter`.
9. Pilih `warna_genangan` pada bagian **Default Style**.
10. Simpan perubahan.

## 8. Layanan GeoServer pada WebGIS

GeoServer menyediakan layanan Web Map Service (WMS)
yang digunakan untuk menampilkan data spasial pada
aplikasi SIGENTA berbasis Leaflet.

Alamat endpoint WMS:

http://localhost:8080/geoserver/tubes_sigweb/wms

Alamat pengujian layanan WMS:

http://localhost:8080/geoserver/tubes_sigweb/wms?service=WMS&version=1.1.1&request=GetCapabilities

Layanan WMS digunakan oleh aplikasi SIGENTA untuk
menampilkan layer v_jalan_filter dan wilayah.

## 9. Pengujian

Setelah konfigurasi selesai, lakukan pengujian untuk memastikan layanan GeoServer dapat digunakan.

Pengujian meliputi:

1. Memastikan GeoServer dapat diakses melalui browser.
2. Memastikan koneksi datastore PostGIS berhasil.
3. Memastikan layer `v_jalan_filter` dan `wilayah` berhasil dipublikasikan.
4. Memastikan style `warna_genangan` diterapkan pada layer jalan.
5. Memastikan layanan WMS dapat menampilkan data spasial pada aplikasi WebGIS SIGENTA.

## 10. Catatan Deployment

Apabila proyek SIGENTA dijalankan pada komputer lain, lakukan instalasi PostgreSQL/PostGIS dan GeoServer terlebih dahulu. Selanjutnya, pulihkan database dari file backup SQL, buat kembali workspace dan datastore, publikasikan layer, serta pasang file SLD sesuai panduan ini.

Sesuaikan alamat server, nama database, kredensial, dan CRS dengan konfigurasi komputer yang digunakan.