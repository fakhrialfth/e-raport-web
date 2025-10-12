<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Rapor {{ $student->nama_siswa ?? 'Siswa' }} - {{ $semester->nama_semester ?? 'Semester' }}</title>
<style>
    body { font-family: "Times New Roman", serif; margin: 40px; line-height: 1.6; }
    h1, h2, h3, h4, h5, h6 { text-align: center; margin: 5px 0; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .underline { text-decoration: underline; }
    .page-break { page-break-after: always; }

    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    td { padding: 4px 6px; vertical-align: top; }

    .garuda { width: 100px; display: block; margin: 0 auto; }
    .title { text-align: center; font-weight: bold; font-size: 18px; margin-top: 10px; }
    .sub-title { text-align: center; font-size: 16px; margin-bottom: 15px; }
    .signature { margin-top: 60px; text-align: center; }

    .section-title {
        background-color: #e74c3c;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 6px;
    }

    .section-title-green {
        background-color: #27ae60;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 6px;
    }

    .section-title-red {
        background-color: #e74c3c;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 6px;
    }

    .section-title-blue {
        background-color: #2c3e50;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 6px;
    }

    .section-title-yellow {
        background-color: #f39c12;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 6px;
    }

    .photo-grid {
        text-align: center;
        margin-top: 10px;
    }
    .photo-item {
        display: inline-block;
        margin: 0 10px;
        vertical-align: top;
    }
    .photo-grid img {
        width: 100px;
        height: 120px;
        border: 2px solid #333;
    }

    .attendance-table td {
        border: 1px solid #333;
        padding: 4px 8px;
    }

    ol li {
        margin-bottom: 10px;
        text-align: justify;
    }
</style>
</head>
<body>

<!-- ================= PAGE 1 ================= -->
<div>
    <h2>PETUNJUK PENGGUNAAN</h2>
    <ol>
        <li>Raport PAUD yang selanjutnya disebut buku Laporan Penilaian Perkembangan Anak (LPPA) Kurikulum Merdeka PAUD dipergunakan selama anak didik mengikuti seluruh program pembelajaran di sekolah <b>NAMATK</b>;</li>
        <li>Apabila anak didik pindah sekolah, buku LPPA dibawa oleh anak didik yang bersangkutan untuk dipergunakan di sekolah baru sebagai bukti pencapaian kompetensi dengan meninggalkan arsip di sekolah asal;</li>
        <li>Apabila buku LPPA hilang, dapat diganti dengan buku LPPA pengganti dan diisi dengan nilai-nilai yang dikutip dari buku induk sekolah asal anak didik dan disahkan oleh kepala sekolah bersangkutan;</li>
        <li>Identitas satuan PAUD dan identitas anak didik diisi sesuai dengan data riil lembaga dan data anak didik bersangkutan;</li>
        <li>Buku LPPA ini dilengkapi dengan pas foto ukuran 3 x 4 cm;</li>
        <li>Penilaian perkembangan anak didik ini diberikan bukan secara kuantitatif (misalnya: 60,70,80 dan seterusnya), melainkan diberikan penilaian secara uraian (diskripsi) sesuai dengan Capaian Pembelajaran;</li>
        <li>Penilaian tersebut di atas, dilakukan dengan menggunakan teknik-teknik penilaian yang berlaku di <b>NAMATK</b> secara terus menerus.</li>
    </ol>
</div>

<div class="page-break"></div>

<!-- ================= PAGE 2 ================= -->
<div>
    <h2>KETERANGAN NILAI KUALITATIF</h2>
    <ol>
        <li>
            <b>Nilai Agama dan Budi Pekerti</b><br>
            Anak percaya kepada Tuhan Yang Maha Esa, mulai mengenal dan mempraktikkan ajaran pokok sesuai dengan agama dan kepercayaannya. Anak berpartisipasi aktif dalam menjaga kebersihan, kesehatan dan keselamatan diri sebagai bentuk rasa sayang terhadap dirinya dan rasa syukur pada Tuhan Yang Maha Esa. Anak menghargai sesama manusia dengan berbagai perbedaannya dan mempraktikkan perilaku baik dan berakhlak mulia. Anak menghargai alam dengan cara merawatnya dan menunjukkan rasa sayang terhadap makhluk hidup yang merupakan ciptaan Tuhan Yang Maha Esa.
        </li>

        <li>
            <b>Jati Diri</b><br>
            Anak mengenali, mengekspresikan, dan mengelola emosi diri serta membangun hubungan sosial secara sehat. Anak mengenal dan memiliki perilaku positif terhadap diri dan lingkungan (keluarga, sekolah, masyarakat, negara, dan dunia) serta rasa bangga sebagai anak Indonesia yang berlandaskan Pancasila. Anak menyesuaikan diri dengan lingkungan, aturan, dan norma yang berlaku. Anak menggunakan fungsi gerak (motorik kasar, halus, dan taktil) untuk mengeksplorasi dan memanipulasi berbagai objek dan lingkungan sekitar sebagai bentuk pengembangan diri.
        </li>

        <li>
            <b>Dasar-dasar Literasi, Matematika, Sains, Teknologi, Rekayasa, dan Seni</b><br>
            Anak mengenali dan memahami berbagai informasi, mengomunikasikan perasaan dan pikiran secara lisan, tulisan, atau menggunakan berbagai media serta membangun percakapan. Anak menunjukkan minat, kegemaran, dan berpartisipasi dalam kegiatan pramembaca dan pramenulis. Anak mengenali dan menggunakan konsep pramatematika untuk memecahkan masalah di dalam kehidupan sehari-hari. Anak menunjukkan kemampuan dasar berpikir kritis, kreatif, dan kolaboratif. Anak menunjukkan rasa ingin tahu melalui observasi, eksplorasi, dan eksperimen dengan menggunakan lingkungan sekitar dan media sebagai sumber belajar, untuk mendapatkan gagasan mengenai fenomena alam dan sosial. Anak menunjukkan kemampuan awal menggunakan dan merekayasa teknologi serta untuk mencari informasi, gagasan, dan keterampilan secara aman dan bertanggung jawab. Anak mengeksplorasi berbagai proses seni, mengekspresikannya serta mengapresiasi karya seni.
        </li>
    </ol>
</div>

<div class="page-break"></div>

<!-- ================= PAGE 3 ================= -->
<div>
    {{-- <img src="{{ public_path('images/garuda.png') }}" alt="Garuda" class="garuda"> --}}
    <h2>LAPORAN</h2>
    <h3>PENILAIAN PERKEMBANGAN ANAK DIDIK</h3>
    <h3>{{ $school_profile->nama_sekolah ?? 'TAMAN KANAK – KANAK IRSYADUL ATHFAL' }}</h3>

    <table>
        <tr><td>Nama Sekolah</td><td>: <b>{{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }}</b></td></tr>
        <tr><td>NPSN</td><td>: <b>{{ $school_profile->npsn ?? '12345678' }}</b></td></tr>
        <tr><td>Alamat Sekolah</td><td>: {{ $school_profile->alamat ?? 'Jalan Raya Parakansalak' }}</td></tr>
        <tr><td>Desa / Kelurahan</td><td>: {{ $school_profile->desa ?? 'Bojong Asih' }}</td></tr>
        <tr><td>Kecamatan</td><td>: {{ $school_profile->kecamatan ?? 'Parakansalak' }}</td></tr>
        <tr><td>Kode Pos</td><td>: {{ $school_profile->kode_pos ?? '43355' }}</td></tr>
        <tr><td>Kabupaten / Kota</td><td>: {{ $school_profile->kabupaten ?? 'Kabupaten Sukabumi' }}</td></tr>
        <tr><td>Provinsi</td><td>: {{ $school_profile->provinsi ?? 'Jawa Barat' }}</td></tr>
        <tr><td>Email</td><td>: {{ $school_profile->email ?? 'tkirsyadulathfal@gmail.com' }}</td></tr>
    </table>

    <br><br>
    <h4>NAMA ANAK DIDIK</h4>
    <h2 class="bold underline">{{ $student->nama_siswa ?? 'NAMA SISWA' }}</h2>
    <p class="center">
        No. Induk : {{ $student->nisn ?? 'N/A' }} <br>
        NISN : {{ $student->nisn ?? 'N/A' }}
    </p>

    <p class="center">
        DINAS PENDIDIKAN KABUPATEN SUKABUMI <br>
        PROVINSI JAWA BARAT
    </p>
</div>

<div class="page-break"></div>

<!-- ================= PAGE 4 ================= -->
<div>
    <h3 class="center">KETERANGAN DIRI ANAK DIDIK</h3>
    <table>
        <tr><td>1</td><td>Nama Anak Didik</td><td>: {{ $student->nama_siswa ?? 'NAMA SISWA' }}</td></tr>
        <tr><td>2</td><td>Nama Panggilan</td><td>: {{ $student->panggilan ?? 'N/A' }}</td></tr>
        <tr><td>3</td><td>NISN / NIS</td><td>: {{ $student->nisn ?? 'N/A' }} / {{ $student->nisn ?? 'N/A' }}</td></tr>
        <tr><td>4</td><td>Jenis Kelamin</td><td>: {{ $student->jenis_kelamin == 'Laki-laki' ? 'Laki-laki' : 'Perempuan' }}</td></tr>
        <tr><td>5</td><td>Tempat, Tanggal Lahir</td><td>:
        @php
            $tanggal_lahir_formatted = 'N/A';
            if (!empty($student->tanggal_lahir)) {
                try {
                    if (is_string($student->tanggal_lahir) && strpos($student->tanggal_lahir, '/') !== false) {
                        $tanggal_lahir_formatted = \Carbon\Carbon::createFromFormat('d/m/Y', $student->tanggal_lahir)->format('d F Y');
                    } else {
                        $tanggal_lahir_formatted = \Carbon\Carbon::parse($student->tanggal_lahir)->format('d F Y');
                    }
                } catch (\Exception $e) {
                    $tanggal_lahir_formatted = $student->tanggal_lahir;
                }
            }
        @endphp
        {{ $student->tempat_lahir ?? 'N/A' }}, {{ $tanggal_lahir_formatted }}
    </td></tr>
        <tr><td>6</td><td>Agama</td><td>: {{ $student->agama ?? 'N/A' }}</td></tr>
        <tr><td>7</td><td>Anak Ke</td><td>: {{ $student->anak_ke ?? 'N/A' }}</td></tr>
        <tr><td>8</td><td>Nama Ayah</td><td>: {{ $student->nama_ayah ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Nama Ibu</td><td>: {{ $student->nama_ibu ?? 'N/A' }}</td></tr>
        <tr><td></td><td>No HP</td><td>: {{ $student->no_hp ?? 'N/A' }}</td></tr>
        <tr><td>9</td><td>Pekerjaan Ayah</td><td>: {{ $student->pekerjaan_ayah ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Pekerjaan Ibu</td><td>: {{ $student->pekerjaan_ibu ?? 'N/A' }}</td></tr>
        <tr><td>10</td><td>Alamat</td><td>: {{ $student->alamat ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Desa / Kelurahan</td><td>: {{ $student->desa ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Kecamatan</td><td>: {{ $student->kecamatan ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Kabupaten / Kota</td><td>: {{ $student->kabupaten ?? 'N/A' }}</td></tr>
        <tr><td></td><td>Provinsi</td><td>: {{ $student->provinsi ?? 'N/A' }}</td></tr>
    </table>

    <table style="width: 100%; margin-top: 40px;">
        <tr>
            <td style="width: 40%; text-align: center; vertical-align: bottom;">
                <!-- tampilkan foto siswa disini -->
                @if(!empty($student->foto) && file_exists(public_path('storage/' . $student->foto)))
                    @php
                        $imageData = base64_encode(file_get_contents(public_path('storage/' . $student->foto)));
                        $imageType = pathinfo(public_path('storage/' . $student->foto), PATHINFO_EXTENSION);
                        $src = 'data:image/' . $imageType . ';base64,' . $imageData;
                    @endphp
                    <img src="{{ $src }}"
                         alt="Foto {{ $student->nama_siswa }}"
                         style="width: 120px; height: 150px; border: 2px solid #333;">
                @else
                    <div style="width: 120px; height: 150px; border: 2px dashed #ccc; margin: 0 auto; background-color: #f9f9f9; line-height: 150px; color: #999; font-size: 12px; text-align: center;">
                        Foto Tidak Tersedia
                    </div>
                @endif
                <!-- <p style="margin-top: 10px; font-size: 12px; color: #666;">Pas Foto 3x4 cm</p> -->
            </td>
            <td style="width: 60%; text-align: left; vertical-align: bottom;">
                <!-- <p style="margin: 0;"> -->
                    {{ $school_profile->kecamatan ?? 'Parakansalak' }}, {{ $tanggal_cetak ?? now()->format('d F Y') }} </br>
                    Kepala {{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }} <br><br><br><br>
                    <b><u>{{ $school_profile->nama_kepala_sekolah ?? 'Siti Djulaiha, S.Pd' }}</u></b>
                <!-- </p> -->
            </td>
        </tr>
    </table>
    
</div>

<div class="page-break"></div>

<!-- ================= PAGE 5 ================= -->
<div>

    <table style="border-collapse: collapse; width: 100%; margin-bottom: 20px;">
        <tr>
            <th colspan="4" style="border: 1px solid #000; padding: 10px; background-color: #f0f0f0; text-align: center;">
                <h3 class="center" style="margin: 0;">Laporan Perkembangan Anak Didik</h3>
            </th>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 8px;">Nama Sekolah</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }}</td>
            <td style="border: 1px solid #000; padding: 8px;">Kelas</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $kelas->nama_kelas ?? 'N/A' }}</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 8px;">Nama Siswa</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $student->nama_siswa ?? 'NAMA SISWA' }}</td>
            <td style="border: 1px solid #000; padding: 8px;">Fase</td>
            <td style="border: 1px solid #000; padding: 8px;">Fondasi</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 8px;">Semester / TA</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $semester->nama_semester ?? 'N/A' }} / {{ $tahun_ajaran ?? '2024/2025' }}</td>
            <td style="border: 1px solid #000; padding: 8px;">Tinggi Badan</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $student->tinggi ?? 'N/A' }} cm</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 8px;">Guru Kelas</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $kelas->waliKelas->nama_guru ?? 'N/A' }}</td>
            <td style="border: 1px solid #000; padding: 8px;">Berat Badan</td>
            <td style="border: 1px solid #000; padding: 8px;">{{ $student->berat ?? 'N/A' }} kg</td>
        </tr>
    </table>

    @if(!empty($capaian_data))
        @foreach($capaian_data as $index => $capaian)
            @if($index > 0)
                <div class="page-break"></div>
            @endif

            <div style="border: 1px solid #000;">
                @php
                    $color_class = 'section-title-green';
                    if($index == 1) $color_class = 'section-title-red';
                    elseif($index == 2) $color_class = 'section-title-blue';
                    elseif($index == 3) $color_class = 'section-title-yellow';
                @endphp
                <div class="{{ $color_class }}">{{ $capaian['nama_capaian'] }}</div>

                @if(!empty($capaian['sub_capaian']))
                <div style='padding: 15px;'>
                    <!-- Paragraf 1: Capaian yang sudah tercapai -->
                    <span style="text-align: justify;">
                        &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; Alhamdulillah di semester ini <span>{{ $student->nama_siswa ?? 'NAMA SISWA' }}</span> sudah mampu,<span>
                            @php
                                $capaian_tercapai = collect($capaian['sub_capaian'])->filter(function($sub) {
                                    return isset($sub['status_capaian']) &&
                                        in_array(strtolower($sub['status_capaian']), ['tercapai', 'sudah', 'ya', ' ✓', '✓']);
                                })->pluck('nama_sub_capaian')->join(', ', ' dan ');
                            @endphp
                            @if(!empty($capaian_tercapai))
                                {{ $capaian_tercapai }}.
                            @else
                                <!-- Jika tidak ada yang tercapai secara eksplisit -->
                                .........................................................................
                            @endif
                        </span>
                    </span>
                    </br>

                    <!-- Paragraf 2: Capaian yang perlu ditingkatkan guru -->
                    <span style="text-align: justify;">
                        &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; Di Semester depan, saya akan membantu ananda untuk, 
                        <span style="text-align: justify;">
                            @php
                                $perlu_ditingkatkan_guru = collect($capaian['sub_capaian'])->filter(function($sub) {
                                    return isset($sub['status_capaian']) &&
                                        in_array(strtolower($sub['status_capaian']), ['perlu_ditingkatkan_guru', 'belum', 'tidak', '✗', '×']);
                                })->pluck('nama_sub_capaian')->join(', ', ' dan ');
                            @endphp
                            @if(!empty($perlu_ditingkatkan_guru))
                                {{ $perlu_ditingkatkan_guru }}.
                            @else
                                <!-- Jika semua sudah tercapai, berikan motivasi -->
                                terus mengasih kemampuan yang sudah dimiliki dan mengembangkan potensi baru.
                            @endif
                        </span>
                    </span>
                    </br>

                    <!-- Paragraf 3: Capaian yang perlu ditingkatkan orangtua -->
                    <span style="text-align: justify;">
                        &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; Di rumah, ayah dan bunda dapat membantu ananda untuk,
                        <span style="text-align: justify;">
                            @php
                                $perlu_ditingkatkan_orangtua = collect($capaian['sub_capaian'])->filter(function($sub) {
                                    return isset($sub['status_capaian']) &&
                                        in_array(strtolower($sub['status_capaian']), ['perlu_ditingkatkan_orangtua', 'butuh dukungan', 'bantuan']);
                                })->pluck('nama_sub_capaian')->join(', ', ' dan ');
                            @endphp
                            @if(!empty($perlu_ditingkatkan_orangtua))
                                {{ $perlu_ditingkatkan_orangtua }}.
                            @else
                                <!-- Default bimbingan untuk orangtua -->
                                memberikan dukungan dan motivasi positif dalam kegiatan sehari-hari, serta menciptakan lingkungan yang mendukung pertumbuhan dan perkembangan ananda.
                            @endif
                        </span>
                    </span>
                </div>

                    <!-- Foto Kegiatan untuk capaian ini -->
                    <div class="{{ $color_class }}">Foto Kegiatan - {{ $capaian['nama_capaian'] }}</div>
                    <div class="photo-grid" style="padding: 15px; margin: 15px 0; min-height: 200px;">
                        @php
                            $capaianId = collect($capaian_data)->firstWhere('nama_capaian', $capaian['nama_capaian']);
                            $currentCapaianId = \App\Models\CapaianPembelajaran::where('nama_capaian', $capaian['nama_capaian'])
                                ->where('kelas_id', $kelas->id)
                                ->where('semester_id', $semester->id)
                                ->first()?->id;
                        @endphp

                        @if(isset($foto_kegiatan[$currentCapaianId]) && count($foto_kegiatan[$currentCapaianId]) > 0)
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    @foreach($foto_kegiatan[$currentCapaianId] as $foto)
                                        <td style="text-align: center; width: 33%; padding: 10px; vertical-align: top;">
                                            @if(file_exists(public_path('storage/' . $foto->path)))
                                                @php
                                                    $imageData = base64_encode(file_get_contents(public_path('storage/' . $foto->path)));
                                                    $imageType = pathinfo(public_path('storage/' . $foto->path), PATHINFO_EXTENSION);
                                                    $src = 'data:image/' . $imageType . ';base64,' . $imageData;
                                                @endphp
                                                <img src="{{ $src }}"
                                                     alt="Foto Kegiatan {{ $capaian['nama_capaian'] }}"
                                                     style="width: 120px; height: 120px; border: 2px solid #333;">
                                            @else
                                                <div style="width: 120px; height: 120px; border: 2px dashed #ccc; margin: 0 auto; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 10px; text-align: center;">
                                                    Foto Error
                                                </div>
                                            @endif
                                            <p style="font-size: 10px; margin: 5px 0 0 0; color: #666;">
                                                Kegiatan {{ $loop->index + 1 }}
                                            </p>
                                        </td>
                                        @if($loop->iteration % 3 == 0)
                                            </tr><tr>
                                        @endif
                                    @endforeach
                                </tr>
                            </table>
                        @else
                            <div style="text-align: center; color: #666; font-style: italic; padding: 40px;">
                                <div style="width: 120px; height: 120px; border: 2px dashed #ccc; margin: 0 auto 10px auto; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 12px; text-align: center;">
                                    Belum Ada Foto
                                </div>
                                <p>Belum ada foto kegiatan untuk {{ strtolower($capaian['nama_capaian']) }}</p>
                            </div>
                        @endif
                    </div>
                @else
                    <p style="text-align:justify; font-style: italic;">Belum ada data penilaian untuk capaian ini.</p>
                @endif
            </div>
        @endforeach
    @else
        <div class="section-title">Nilai Agama dan Budi Pekerti</div>
        <p style="text-align:justify; font-style: italic;">
            Belum ada data penilaian yang tersedia untuk semester ini.
        </p>
    @endif
</div>

<div class="page-break"></div>

<!-- ================= PAGE 6 ================= -->
<div>
    <h3 class="center">Catatan Perkembangan</h3>
    <!-- Buatkan table disini untuk mengisi catatan secara manual dengan kolom nya di isi titik-titik -->
     <table class="table-bordered" style="width:100%; border: 1px solid #000; margin-bottom: 20px;">
          <thead>
              <tr>
                  <th style="background:#6cc66c;">Catatan</th>
              </tr>
          </thead>
          <tbody>
              <tr>
                  <td style="height: 100px; vertical-align: top;">...</td>
              </tr>
          </tbody>
    </table>

    <table class="attendance-table" style="width:40%;">
        <tr><td colspan="2" class="center bold" style="background:#6cc66c;">Ketidakhadiran</td></tr>
        <tr><td>Sakit</td><td>: {{ $kehadiran->sakit ?? '0' }}</td></tr>
        <tr><td>Izin</td><td>: {{ $kehadiran->izin ?? '0' }}</td></tr>
        <tr><td>Tanpa Keterangan</td><td>: {{ $kehadiran->tanpa_keterangan ?? '0' }}</td></tr>
    </table>

    <p style="text-align:right;">
        {{ $school_profile->kecamatan ?? 'Parakansalak' }}, {{ $tanggal_cetak ?? now()->format('d F Y') }} <br><br>
        <!-- Guru Kelas <br><b><u>{{ $kelas->waliKelas->nama_guru ?? 'NAMA GURU' }}</u></b><br><br>
        Kepala {{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }} <br><b><u>{{ $school_profile->nama_kepala_sekolah ?? 'Siti Djulaiha, S.Pd' }}</u></b> -->
    </p>

    <table style="width:100%; margin-top: 20px;">
        <tr>
            <td style="width:50%; text-align: center;">
                <p>Mengetahui,</br><span>Orang Tua / Wali</span></p>
                <p style="margin-top: 60px;">
                    ............................................
                </p>
            </td>
            <td style="width:50%; text-align: center;">
                </br>
                <p>Guru Kelas</p>
                <p style="margin-top: 60px;">{{ $kelas->waliKelas->nama_guru ?? 'NAMA GURU' }}</p>
            </td>
        </tr>
    </table>

    <div style="text-align: center; margin-top: 50px;">
        <p>
            Mengetahui </br>
            <span>Kepala {{ $school_profile->nama_sekolah ?? '' }}</sapn>
        </p>
        
        <h4 style="margin-top: 60px;">{{ $school_profile->nama_kepala_sekolah ?? 'Siti Djulaiha, S.Pd' }}</h4>
    </div>
    
</div>

</body>
</html>