<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Rapor {{ $student->nama_siswa ?? 'Siswa' }} - {{ $semester->nama_semester ?? 'Semester' }}</title>
<style>
    body { font-family: "Times New Roman", serif; margin: 20px; line-height: 1.5; position: relative; }
    h1, h2, h3, h4, h5, h6 { text-align: center; margin: 3px 0; }
    .center { text-align: center; }
    .bold { font-weight: bold; }
    .underline { text-decoration: underline; }
    .page-break { page-break-after: always; }

    table { width: 100%; border-collapse: collapse; margin: 5px 0; }
    td { padding: 3px 5px; vertical-align: top; }

    .garuda { width: 100px; display: block; margin: 0 auto; }
    .title { text-align: center; font-weight: bold; font-size: 16px; margin-top: 5px; }
    .sub-title { text-align: center; font-size: 14px; margin-bottom: 10px; }
    .signature { margin-top: 40px; text-align: center; }

    .section-title {
        background-color: #e74c3c;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 4px;
    }

    .section-title-green {
        background-color: #27ae60;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 4px;
    }

    .section-title-red {
        background-color: #e74c3c;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 4px;
    }

    .section-title-blue {
        background-color: #2c3e50;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 4px;
    }

    .section-title-yellow {
        background-color: #f39c12;
        color: white;
        text-align: center;
        font-weight: bold;
        padding: 4px;
    }

    .photo-grid {
        text-align: center;
        margin-top: 5px;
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
        padding: 2px 4px;
    }

    ol li {
        margin-bottom: 8px;
        text-align: justify;
    }

    .header-kops {
        text-align: center;
        border-bottom: 2px solid #333;
        padding-bottom: 5px;
        margin-bottom: 15px;
        z-index: 1;
    }

    .header-kops .judul-header {
        font-weight: normal;
        margin: 1px 0;
        font-size: 10px;
    }

    .header-kops .judul-header-tk {
        font-weight: bold;
        font-size: 20px;
    }

    .header-kops .sub-judul {
        font-weight: bold;
        margin: 1px 0;
        font-size: 10px;
    }

    .header-kops .email {
        font-weight: bold;
        font-style: italic;
        font-size: 8px;
        margin-top: 2px;
    }
</style>
</head>
<body>
@php
    // Tentukan apakah menggunakan pola dekoratif
    $use_template_background = false;

    if (isset($raport_template_setting) && $raport_template_setting) {
        $use_template_background = $raport_template_setting->menggunakan_template_background;
    }

    // Helper function untuk format tanggal dalam bahasa Indonesia
    function formatTanggalIndonesia($date) {
        if (!$date) return '';

        $bulan = [
            1 => 'Januari',
            2 => 'Februari',
            3 => 'Maret',
            4 => 'April',
            5 => 'Mei',
            6 => 'Juni',
            7 => 'Juli',
            8 => 'Agustus',
            9 => 'September',
            10 => 'Oktober',
            11 => 'November',
            12 => 'Desember'
        ];

        if (is_string($date)) {
            $dateObj = \Carbon\Carbon::parse($date);
        } else {
            $dateObj = $date;
        }

        return $dateObj->format('d') . ' ' . $bulan[$dateObj->format('n')] . ' ' . $dateObj->format('Y');
    }
@endphp

<!-- ================= PAGE 1 ================= -->
<div>
    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 1 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -20px; left: -20px; width: 80px; height: 80px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 50px; right: -30px; width: 100px; height: 100px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 100px; left: -40px; width: 70px; height: 70px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: -30px; right: 50px; width: 90px; height: 90px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 200px; left: -15px; width: 60px; height: 120px; background-color: #f9c5d1; border-radius: 60px 60px 0 0; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 150px; right: -20px; width: 80px; height: 160px; background-color: #a7d8f0; border-radius: 0 0 40px 40px; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 120px; left: 10px; width: 40px; height: 40px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 280px; right: 20px; width: 35px; height: 35px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 200px; right: -10px; width: 45px; height: 45px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 60px; left: 15px; width: 38px; height: 38px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Oval/Elips -->
    <div style="position: absolute; top: 80px; left: 5px; width: 30px; height: 50px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 130px; right: 5px; width: 25px; height: 45px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Gelombang air di bagian bawah -->
    <div style="position: absolute; bottom: -15px; left: 0; width: 100%; height: 40px; z-index: -1; opacity: 0.4;">
        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 20px; background-color: #a7d8f0; border-radius: 50% 50% 0 0;"></div>
        <div style="position: absolute; bottom: 5px; left: 0; width: 100%; height: 15px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
        <div style="position: absolute; bottom: 10px; left: 0; width: 100%; height: 10px; background-color: #fde6a2; border-radius: 50% 50% 0 0; opacity: 0.5;"></div>
    </div>

    <!-- Gelombang air di bagian atas -->
    <div style="position: absolute; top: -15px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 15px; background-color: #d9c7f1; border-radius: 0 0 50% 50%;"></div>
        <div style="position: absolute; top: 8px; left: 0; width: 100%; height: 12px; background-color: #a7d8f0; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
    </div>

    <!-- Bentuk segitiga (menggunakan border trick) -->
    <div style="position: absolute; top: 350px; left: -10px; width: 0; height: 0; border-left: 20px solid transparent; border-right: 20px solid transparent; border-bottom: 35px solid #fde6a2; opacity: 0.4; z-index: -1;"></div>
    <div style="position: absolute; top: 380px; right: -15px; width: 0; height: 0; border-left: 18px solid transparent; border-right: 18px solid transparent; border-bottom: 30px solid #d9c7f1; opacity: 0.4; z-index: -1;"></div>
    @endif

    <h2>PETUNJUK PENGGUNAAN</h2>
    <ol>
        <li>Raport PAUD yang selanjutnya disebut buku Laporan Penilaian Perkembangan Anak (LPPA) Kurikulum Merdeka PAUD dipergunakan selama anak didik mengikuti seluruh program pembelajaran di sekolah <b>{{ $school_profile->nama_sekolah ?? '' }}</b>;</li>
        <li>Apabila anak didik pindah sekolah, buku LPPA dibawa oleh anak didik yang bersangkutan untuk dipergunakan di sekolah baru sebagai bukti pencapaian kompetensi dengan meninggalkan arsip di sekolah asal;</li>
        <li>Apabila buku LPPA hilang, dapat diganti dengan buku LPPA pengganti dan diisi dengan nilai-nilai yang dikutip dari buku induk sekolah asal anak didik dan disahkan oleh kepala sekolah bersangkutan;</li>
        <li>Identitas satuan PAUD dan identitas anak didik diisi sesuai dengan data riil lembaga dan data anak didik bersangkutan;</li>
        <li>Buku LPPA ini dilengkapi dengan pas foto ukuran 3 x 4 cm;</li>
        <li>Penilaian perkembangan anak didik ini diberikan bukan secara kuantitatif (misalnya: 60,70,80 dan seterusnya), melainkan diberikan penilaian secara uraian (diskripsi) sesuai dengan Capaian Pembelajaran;</li>
        <li>Penilaian tersebut di atas, dilakukan dengan menggunakan teknik-teknik penilaian yang berlaku di <b>{{ $school_profile->nama_sekolah ?? '' }}</b> secara terus menerus.</li>
    </ol>
</div>

<div class="page-break"></div>

<!-- ================= PAGE 2 ================= -->
<div>
    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 2 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -25px; right: -25px; width: 85px; height: 85px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 80px; left: -35px; width: 110px; height: 110px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 150px; right: -45px; width: 75px; height: 75px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: -25px; left: 40px; width: 95px; height: 95px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 250px; right: -15px; width: 65px; height: 130px; background-color: #d9c7f1; border-radius: 0 0 32px 32px; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 180px; left: -20px; width: 85px; height: 170px; background-color: #fde6a2; border-radius: 42px 42px 0 0; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 30px; left: 15px; width: 42px; height: 42px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 200px; right: 25px; width: 36px; height: 36px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 80px; left: 8px; width: 40px; height: 40px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 200px; right: 12px; width: 38px; height: 38px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Bentuk lonjong/hati -->
    <div style="position: absolute; top: 140px; left: 12px; width: 28px; height: 35px; background-color: #f9c5d1; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; top: 320px; right: 8px; width: 25px; height: 30px; background-color: #a7d8f0; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); z-index: -1; opacity: 0.6;"></div>

    <!-- Bintang (menggunakan transform) -->
    <div style="position: absolute; top: 60px; right: 50px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 25px solid #fde6a2; opacity: 0.6; z-index: -1; transform: rotate(35deg);"></div>
    <div style="position: absolute; top: 67px; right: 50px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 25px solid #fde6a2; opacity: 0.6; z-index: -1; transform: rotate(-35deg);"></div>
    <div style="position: absolute; top: 75px; right: 40px; width: 0; height: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 18px solid #fde6a2; opacity: 0.6; z-index: -1; transform: rotate(35deg);"></div>

    <!-- Gelombang air di samping kiri -->
    <div style="position: absolute; top: 0; left: -20px; width: 40px; height: 100%; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 50px; left: 0; width: 30px; height: 60px; background-color: #a7d8f0; border-radius: 0 30px 30px 0;"></div>
        <div style="position: absolute; top: 120px; left: 0; width: 25px; height: 50px; background-color: #f9c5d1; border-radius: 0 25px 25px 0; opacity: 0.7;"></div>
        <div style="position: absolute; top: 180px; left: 0; width: 35px; height: 70px; background-color: #d9c7f1; border-radius: 0 35px 35px 0; opacity: 0.5;"></div>
    </div>

    <!-- Gelombang air di samping kanan -->
    <div style="position: absolute; top: 0; right: -20px; width: 40px; height: 100%; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 80px; right: 0; width: 30px; height: 55px; background-color: #fde6a2; border-radius: 30px 0 0 30px;"></div>
        <div style="position: absolute; top: 150px; right: 0; width: 25px; height: 45px; background-color: #a7d8f0; border-radius: 25px 0 0 25px; opacity: 0.7;"></div>
        <div style="position: absolute; top: 210px; right: 0; width: 32px; height: 65px; background-color: #f9c5d1; border-radius: 32px 0 0 32px; opacity: 0.5;"></div>
    </div>

    <!-- Bentuk diamond -->
    <div style="position: absolute; top: 280px; left: 20px; width: 30px; height: 30px; background-color: #d9c7f1; transform: rotate(45deg); opacity: 0.5; z-index: -1;"></div>
    <div style="position: absolute; bottom: 120px; right: 25px; width: 25px; height: 25px; background-color: #fde6a2; transform: rotate(45deg); opacity: 0.6; z-index: -1;"></div>
    @endif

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
    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 3 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -30px; left: 20px; width: 90px; height: 90px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; top: 60px; right: -40px; width: 105px; height: 105px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 200px; left: -50px; width: 80px; height: 80px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: -20px; right: -20px; width: 100px; height: 100px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 180px; left: -25px; width: 70px; height: 140px; background-color: #a7d8f0; border-radius: 35px 35px 0 0; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 120px; right: -30px; width: 90px; height: 180px; background-color: #f9c5d1; border-radius: 0 0 45px 45px; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 40px; left: 50px; width: 45px; height: 45px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 150px; left: 30px; width: 38px; height: 38px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 120px; right: 40px; width: 42px; height: 42px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 80px; left: 25px; width: 36px; height: 36px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 250px; right: 50px; width: 40px; height: 40px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Bentuk bulan sabit -->
    <div style="position: absolute; top: 80px; right: 60px; width: 40px; height: 40px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 75px; right: 55px; width: 35px; height: 35px; background-color: white; border-radius: 50%; z-index: -1;"></div>

    <!-- Bentuk awan -->
    <div style="position: absolute; bottom: 160px; left: 40px; z-index: -1; opacity: 0.4;">
        <div style="position: absolute; bottom: 0; left: 0; width: 35px; height: 25px; background-color: #a7d8f0; border-radius: 25px 25px 0 0;"></div>
        <div style="position: absolute; bottom: 5px; left: 15px; width: 30px; height: 20px; background-color: #a7d8f0; border-radius: 20px 20px 0 0;"></div>
        <div style="position: absolute; bottom: 3px; left: 30px; width: 25px; height: 22px; background-color: #a7d8f0; border-radius: 22px 22px 0 0;"></div>
    </div>

    <!-- Gelombang air di bagian atas -->
    <div style="position: absolute; top: -10px; left: 0; width: 100%; height: 35px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 18px; background-color: #f9c5d1; border-radius: 0 0 50% 50%;"></div>
        <div style="position: absolute; top: 10px; left: 0; width: 100%; height: 15px; background-color: #d9c7f1; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
        <div style="position: absolute; top: 18px; left: 0; width: 100%; height: 12px; background-color: #fde6a2; border-radius: 0 0 50% 50%; opacity: 0.5;"></div>
    </div>

    <!-- Gelombang air di bagian bawah -->
    <div style="position: absolute; bottom: -10px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 15px; background-color: #a7d8f0; border-radius: 50% 50% 0 0;"></div>
        <div style="position: absolute; bottom: 8px; left: 0; width: 100%; height: 12px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
    </div>

    <!-- Bentuk hexagon (sederhana) -->
    <div style="position: absolute; top: 300px; left: 15px; width: 30px; height: 20px; background-color: #d9c7f1; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; top: 295px; left: 5px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-bottom: 10px solid #d9c7f1; opacity: 0.5; z-index: -1;"></div>
    <div style="position: absolute; top: 315px; left: 5px; width: 0; height: 0; border-left: 15px solid transparent; border-right: 15px solid transparent; border-top: 10px solid #d9c7f1; opacity: 0.5; z-index: -1;"></div>

    <!-- Bintang-bintang kecil -->
    <div style="position: absolute; top: 60px; left: 120px; width: 3px; height: 3px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.8;"></div>
    <div style="position: absolute; top: 90px; right: 100px; width: 4px; height: 4px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 200px; left: 80px; width: 3px; height: 3px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.8;"></div>
    <div style="position: absolute; bottom: 100px; right: 80px; width: 4px; height: 4px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    @endif

    @php
        use App\Helpers\PdfHelper;

        $logoSource = null;
        $logoType = 'png';

        // Prioritaskan logo dari raport_template_setting
        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_biodata_sekolah)) {
            $imageData = PdfHelper::getImageBase64($raport_template_setting->logo_biodata_sekolah);
            if ($imageData) {
                $logoSource = $imageData['data'];
                $logoType = $imageData['type'];
            }
        }

        // Jika tidak ada logo dari setting, gunakan logo garuda default
        if (!$logoSource) {
            $imageData = PdfHelper::getImageBase64('logo-garuda.png');
            if ($imageData) {
                $logoSource = $imageData['data'];
                $logoType = $imageData['type'];
            }
        }
    @endphp

    @if($logoSource)
        <div style="text-align: center; margin-bottom: 20px;">
            <img src="{{ $logoSource }}" alt="Logo Sekolah" style="width: 180px; height: auto; display: inline-block;">
        </div>
    @endif
    <h2>LAPORAN</h2>
    <h3>PENILAIAN PERKEMBANGAN ANAK DIDIK</h3>
    <h3>{{ $school_profile->nama_sekolah ?? 'TAMAN KANAK – KANAK IRSYADUL ATHFAL' }}</h3>

    <table>
        <tr><td>Nama Sekolah</td><td>: <b>{{ $school_profile->nama_sekolah ?? '' }}</b></td></tr>
        <tr><td>NPSN</td><td>: <b>{{ $school_profile->npsn ?? '' }}</b></td></tr>
        <tr><td>Alamat Sekolah</td><td>: {{ $school_profile->alamat_sekolah ?? '' }}</td></tr>
        <tr><td>Desa / Kelurahan</td><td>: {{ $school_profile->desa ?? '' }}</td></tr>
        <tr><td>Kecamatan</td><td>: {{ $school_profile->kecamatan ?? '' }}</td></tr>
        <tr><td>Kode Pos</td><td>: {{ $school_profile->kode_pos ?? '43355' }}</td></tr>
        <tr><td>Kabupaten / Kota</td><td>: {{ $school_profile->kabupaten ?? '' }}</td></tr>
        <tr><td>Provinsi</td><td>: {{ $school_profile->provinsi ?? '' }}</td></tr>
        <tr><td>Email</td><td>: {{ $school_profile->email ?? '' }}</td></tr>
    </table>

    <br><br>
    <h4>NAMA ANAK DIDIK</h4>
    <h2 class="bold underline">{{ $student->nama_siswa ?? 'NAMA SISWA' }}</h2>
    <p class="center">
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
    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 4 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -20px; right: 30px; width: 95px; height: 95px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; top: 100px; left: -25px; width: 85px; height: 85px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 250px; right: -35px; width: 70px; height: 70px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: -30px; left: -30px; width: 80px; height: 80px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 200px; right: -20px; width: 75px; height: 150px; background-color: #fde6a2; border-radius: 0 0 37px 37px; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 150px; left: -30px; width: 80px; height: 160px; background-color: #d9c7f1; border-radius: 40px 40px 0 0; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 60px; right: 100px; width: 38px; height: 38px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 180px; right: 60px; width: 42px; height: 42px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 180px; left: 50px; width: 36px; height: 36px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 100px; right: 80px; width: 40px; height: 40px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 280px; left: 70px; width: 35px; height: 35px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Bentuk bunga -->
    <div style="position: absolute; top: 40px; left: 40px; z-index: -1; opacity: 0.5;">
        <div style="position: absolute; top: 8px; left: 0; width: 15px; height: 15px; background-color: #f9c5d1; border-radius: 50%;"></div>
        <div style="position: absolute; top: 0; left: 8px; width: 15px; height: 15px; background-color: #f9c5d1; border-radius: 50%;"></div>
        <div style="position: absolute; top: 8px; left: 16px; width: 15px; height: 15px; background-color: #f9c5d1; border-radius: 50%;"></div>
        <div style="position: absolute; top: 16px; left: 8px; width: 15px; height: 15px; background-color: #f9c5d1; border-radius: 50%;"></div>
        <div style="position: absolute; top: 10px; left: 10px; width: 10px; height: 10px; background-color: #fde6a2; border-radius: 50%;"></div>
    </div>

    <!-- Bentuk spiral -->
    <div style="position: absolute; bottom: 120px; right: 40px; z-index: -1; opacity: 0.4;">
        <div style="position: absolute; bottom: 0; right: 0; width: 25px; height: 25px; background-color: #a7d8f0; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 5px; right: 5px; width: 18px; height: 18px; background-color: white; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 8px; right: 8px; width: 12px; height: 12px; background-color: #d9c7f1; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 10px; right: 10px; width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 11px; right: 11px; width: 5px; height: 5px; background-color: #fde6a2; border-radius: 50%;"></div>
    </div>

    <!-- Gelombang air vertikal di kiri -->
    <div style="position: absolute; top: 0; left: -15px; width: 30px; height: 100%; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 40px; left: 0; width: 25px; height: 50px; background-color: #f9c5d1; border-radius: 0 25px 25px 0;"></div>
        <div style="position: absolute; top: 100px; left: 0; width: 20px; height: 40px; background-color: #a7d8f0; border-radius: 0 20px 20px 0; opacity: 0.7;"></div>
        <div style="position: absolute; top: 150px; left: 0; width: 28px; height: 60px; background-color: #d9c7f1; border-radius: 0 28px 28px 0; opacity: 0.5;"></div>
        <div style="position: absolute; top: 220px; left: 0; width: 22px; height: 45px; background-color: #fde6a2; border-radius: 0 22px 22px 0; opacity: 0.6;"></div>
    </div>

    <!-- Gelombang air vertikal di kanan -->
    <div style="position: absolute; top: 0; right: -15px; width: 30px; height: 100%; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 60px; right: 0; width: 25px; height: 45px; background-color: #d9c7f1; border-radius: 25px 0 0 25px;"></div>
        <div style="position: absolute; top: 120px; right: 0; width: 20px; height: 35px; background-color: #fde6a2; border-radius: 20px 0 0 20px; opacity: 0.7;"></div>
        <div style="position: absolute; top: 170px; right: 0; width: 28px; height: 55px; background-color: #f9c5d1; border-radius: 28px 0 0 28px; opacity: 0.5;"></div>
        <div style="position: absolute; top: 240px; right: 0; width: 23px; height: 40px; background-color: #a7d8f0; border-radius: 23px 0 0 23px; opacity: 0.6;"></div>
    </div>

    <!-- Bentuk cross/X -->
    <div style="position: absolute; top: 320px; left: 30px; z-index: -1; opacity: 0.5;">
        <div style="position: absolute; top: 0; left: 0; width: 25px; height: 3px; background-color: #fde6a2; transform: rotate(45deg);"></div>
        <div style="position: absolute; top: 0; left: 0; width: 25px; height: 3px; background-color: #fde6a2; transform: rotate(-45deg);"></div>
    </div>

    <!-- Bentuk plus/+ -->
    <div style="position: absolute; bottom: 60px; left: 100px; z-index: -1; opacity: 0.6;">
        <div style="position: absolute; top: 10px; left: 0; width: 20px; height: 3px; background-color: #a7d8f0;"></div>
        <div style="position: absolute; top: 0; left: 10px; width: 3px; height: 25px; background-color: #a7d8f0;"></div>
    </div>

    <!-- Titik-titik pola -->
    <div style="position: absolute; top: 25px; left: 150px; width: 4px; height: 4px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 35px; left: 160px; width: 3px; height: 3px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 30px; left: 170px; width: 4px; height: 4px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 40px; left: 180px; width: 3px; height: 3px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 20px; left: 185px; width: 4px; height: 4px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    @endif

    <h3 class="center">KETERANGAN DIRI ANAK DIDIK</h3>
    <table>
        <tr><td>1</td><td>Nama Anak Didik</td><td>: {{ $student->nama_siswa ?? 'NAMA SISWA' }}</td></tr>
        <tr><td>2</td><td>Nama Panggilan</td><td>: {{ $student->panggilan ?? 'N/A' }}</td></tr>
        <tr><td>3</td><td>NISN</td><td>: {{ $student->nisn ?? 'N/A' }}</td></tr>
        <tr><td>4</td><td>Jenis Kelamin</td><td>: {{ $student->jenis_kelamin == 'Laki-laki' ? 'Laki-laki' : 'Perempuan' }}</td></tr>
        <tr><td>5</td><td>Tempat, Tanggal Lahir</td><td>:
        @php
            $tanggal_lahir_formatted = 'N/A';
            if (!empty($student->tanggal_lahir)) {
                try {
                    if (is_string($student->tanggal_lahir) && strpos($student->tanggal_lahir, '/') !== false) {
                        $tanggal_lahir_formatted = formatTanggalIndonesia(\Carbon\Carbon::createFromFormat('d/m/Y', $student->tanggal_lahir));
                    } else {
                        $tanggal_lahir_formatted = formatTanggalIndonesia($student->tanggal_lahir);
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

    @php
        // Tentukan tanggal cetak - prioritaskan dari raport_template_setting
        $tanggal_ttd = $tanggal_cetak; // fallback ke existing

        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->tanggal_penandatanganan)) {
            try {
                $tanggal_ttd = formatTanggalIndonesia($raport_template_setting->tanggal_penandatanganan);
            } catch (\Exception $e) {
                $tanggal_ttd = $tanggal_cetak; // fallback jika parsing gagal
            }
        }
    @endphp

    <table style="width: 100%; margin-top: 25px;">
        <tr>
            <td style="width: 40%; text-align: center; vertical-align: bottom;">
                <!-- tampilkan foto siswa disini -->
                @php
                    use App\Helpers\PdfHelper;
                    $studentImageSrc = null;
                    if(!empty($student->foto)) {
                        $imageData = PdfHelper::getImageBase64($student->foto);
                        if ($imageData) {
                            $studentImageSrc = $imageData['data'];
                        }
                    }
                @endphp
                @if($studentImageSrc)
                    <img src="{{ $studentImageSrc }}"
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
                    {{ $school_profile->kecamatan ?? 'N/A' }}, {{ $tanggal_ttd }} </br>
                    Kepala {{ $school_profile->nama_sekolah ?? '' }} <br><br><br><br>
                    <b><u>{{ $school_profile->nama_kepala_sekolah ?? '' }}</u></b> <br>
                    <b>{{ $school_profile->nip ?? $school_profile->nuptk ?? '' }}</b>
                <!-- </p> -->
            </td>
        </tr>
    </table>
    
</div>

<div class="page-break"></div>

<!-- ================= PAGE 5 ================= -->
<div>
    <!-- Header Kops Surat -->
    <div class="header-kops">
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <!-- Logo Kiri -->
                <td style="width: 15%; text-align: center; vertical-align: middle;">
                    @php
                                $logoKiriSource = null;
                                $logoKiriType = 'png';

                                // Prioritaskan logo dari raport_template_setting
                                if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kiri)) {
                                    // Get the correct path based on environment
                                    if (env('APP_ENV') === 'production') {
                                        // In production, files are in public_html/storage/photos
                                        $logoKiriPath = base_path('../public_html/storage/photos/' . $raport_template_setting->logo_kop_kiri);
                                    } else {
                                        // In local, files are in storage/photos
                                        $logoKiriPath = storage_path('photos/' . $raport_template_setting->logo_kop_kiri);
                                    }
                                    if (file_exists($logoKiriPath)) {
                                        $logoKiriSource = $logoKiriPath;
                                        $logoKiriType = strtolower(pathinfo($logoKiriPath, PATHINFO_EXTENSION));
                                        if ($logoKiriType == 'jpg') $logoKiriType = 'jpeg';
                                    }
                                }

                                // Jika tidak ada logo dari setting, gunakan logo dinas-pendidikan-sukabumi default
                                if (!$logoKiriSource) {
                                    // Get the correct path based on environment
                                    if (env('APP_ENV') === 'production') {
                                        // In production, files are in public_html/storage/photos
                                        $defaultPath = base_path('../public_html/storage/photos/dinas-pendidikan-sukabumi.png');
                                    } else {
                                        // In local, files are in storage/photos
                                        $defaultPath = storage_path('photos/dinas-pendidikan-sukabumi.png');
                                    }
                                    if (file_exists($defaultPath)) {
                                        $logoKiriSource = $defaultPath;
                                        $logoKiriType = 'png';
                                    }
                                }
                            @endphp

                            @if($logoKiriSource)
                                @php
                                    $imageData = base64_encode(file_get_contents($logoKiriSource));
                                    $src = 'data:image/' . $logoKiriType . ';base64,' . $imageData;
                                @endphp
                        <img src="{{ $src }}" alt="Logo Kiri" style="width: 80px; height: auto;">
                    @endif
                </td>

                <!-- Tengah - Judul Header -->
                <td style="width: 70%; text-align: center; vertical-align: middle;">
                    <div class="judul-header">{{ $raport_template_setting->judul_kop_surat ?? 'DINAS PENDIDIKAN KABUPATEN SUKABUMI' }}</div>
                    <div class="judul-header-tk">{{ $school_profile->nama_sekolah ?? '' }}</div>
                    <div class="sub-judul">{{ $school_profile->alamat_sekolah ?? '' }} {{ $school_profile->desa ?? 'Bojong Asih' }} {{ $school_profile->kecamatan ?? 'Parakansalak' }}</div>
                    <div class="sub-judul">Kabupaten {{ $school_profile->kabupaten ?? 'Sukabumi' }} {{ $school_profile->provinsi ?? 'Jawa Barat' }}</div>
                    <div class="email">Email : {{ $school_profile->email ?? 'tkirsyadulathfal@gmail.com' }}</div>
                </td>

                <!-- Logo Kanan -->
                <td style="width: 15%; text-align: center; vertical-align: middle;">
                    @php
                        $logoKananSource = null;
                        $logoKananType = 'png';

                        // Prioritaskan logo dari raport_template_setting
                        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kanan)) {
                            // Get the correct path based on environment
                            if (env('APP_ENV') === 'production') {
                                // In production, files are in public_html/storage/photos
                                $logoKananPath = base_path('../public_html/storage/photos/' . $raport_template_setting->logo_kop_kanan);
                            } else {
                                // In local, files are in storage/photos
                                $logoKananPath = storage_path('photos/' . $raport_template_setting->logo_kop_kanan);
                            }
                            if (file_exists($logoKananPath)) {
                                $logoKananSource = $logoKananPath;
                                $logoKananType = strtolower(pathinfo($logoKananPath, PATHINFO_EXTENSION));
                                if ($logoKananType == 'jpg') $logoKananType = 'jpeg';
                            }
                        }

                        // Jika tidak ada logo dari setting, gunakan logo sekolah dari school profile
                        if (!$logoKananSource && !empty($school_profile->logo)) {
                            $imageData = PdfHelper::getImageBase64($school_profile->logo);
                            if ($imageData) {
                                $logoKananSource = $imageData['data'];
                                $logoKananType = $imageData['type'];
                            }
                        }
                    @endphp

                    @if($logoKananSource)
                        @php
                            // If $logoKananSource is already base64 data (starts with 'data:'), use it directly
                            if (strpos($logoKananSource, 'data:') === 0) {
                                $src = $logoKananSource;
                            } else {
                                // Otherwise, encode it
                                $imageData = base64_encode(file_get_contents($logoKananSource));
                                $src = 'data:image/' . $logoKananType . ';base64,' . $imageData;
                            }
                        @endphp
                        <img src="{{ $src }}" alt="Logo Kanan" style="width: 80px; height: auto;">
                    @endif
                </td>
            </tr>
        </table>
    </div>

    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 5 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -25px; left: 10px; width: 88px; height: 88px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 70px; right: -20px; width: 102px; height: 102px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 180px; left: -35px; width: 78px; height: 78px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: -25px; right: 60px; width: 92px; height: 92px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 220px; left: -20px; width: 68px; height: 136px; background-color: #f9c5d1; border-radius: 34px 34px 0 0; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 160px; right: -25px; width: 82px; height: 164px; background-color: #a7d8f0; border-radius: 0 0 41px 41px; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 30px; left: 80px; width: 40px; height: 40px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 120px; right: 90px; width: 36px; height: 36px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 140px; left: 60px; width: 38px; height: 38px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 80px; right: 70px; width: 42px; height: 42px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 200px; left: 120px; width: 35px; height: 35px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Bentuk matahari -->
    <div style="position: absolute; top: 50px; right: 150px; z-index: -1; opacity: 0.6;">
        <div style="position: absolute; top: 15px; left: 15px; width: 20px; height: 20px; background-color: #fde6a2; border-radius: 50%;"></div>
        <!-- Sinar matahari -->
        <div style="position: absolute; top: 5px; left: 23px; width: 4px; height: 10px; background-color: #fde6a2;"></div>
        <div style="position: absolute; top: 23px; left: 5px; width: 10px; height: 4px; background-color: #fde6a2;"></div>
        <div style="position: absolute; top: 23px; left: 35px; width: 10px; height: 4px; background-color: #fde6a2;"></div>
        <div style="position: absolute; top: 35px; left: 23px; width: 4px; height: 10px; background-color: #fde6a2;"></div>
        <div style="position: absolute; top: 10px; left: 10px; width: 8px; height: 3px; background-color: #fde6a2; transform: rotate(45deg);"></div>
        <div style="position: absolute; top: 10px; left: 32px; width: 8px; height: 3px; background-color: #fde6a2; transform: rotate(-45deg);"></div>
        <div style="position: absolute; top: 32px; left: 10px; width: 8px; height: 3px; background-color: #fde6a2; transform: rotate(-45deg);"></div>
        <div style="position: absolute; top: 32px; left: 32px; width: 8px; height: 3px; background-color: #fde6a2; transform: rotate(45deg);"></div>
    </div>

    <!-- Bentuk pohon -->
    <div style="position: absolute; bottom: 100px; left: 30px; z-index: -1; opacity: 0.5;">
        <div style="position: absolute; bottom: 0; left: 22px; width: 6px; height: 25px; background-color: #a7d8f0;"></div>
        <div style="position: absolute; bottom: 20px; left: 15px; width: 20px; height: 20px; background-color: #a7d8f0; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 30px; left: 10px; width: 30px; height: 30px; background-color: #a7d8f0; border-radius: 50%;"></div>
        <div style="position: absolute; bottom: 35px; left: 5px; width: 40px; height: 40px; background-color: #a7d8f0; border-radius: 50%;"></div>
    </div>

    <!-- Gelombang air di atas dan bawah -->
    <div style="position: absolute; top: -5px; left: 0; width: 100%; height: 25px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 12px; background-color: #f9c5d1; border-radius: 0 0 50% 50%;"></div>
        <div style="position: absolute; top: 8px; left: 0; width: 100%; height: 10px; background-color: #d9c7f1; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
        <div style="position: absolute; top: 15px; left: 0; width: 100%; height: 8px; background-color: #fde6a2; border-radius: 0 0 50% 50%; opacity: 0.5;"></div>
    </div>

    <div style="position: absolute; bottom: -5px; left: 0; width: 100%; height: 25px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 12px; background-color: #a7d8f0; border-radius: 50% 50% 0 0;"></div>
        <div style="position: absolute; bottom: 8px; left: 0; width: 100%; height: 10px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
        <div style="position: absolute; bottom: 15px; left: 0; width: 100%; height: 8px; background-color: #d9c7f1; border-radius: 50% 50% 0 0; opacity: 0.5;"></div>
    </div>

    <!-- Bentuk hati -->
    <div style="position: absolute; top: 250px; right: 120px; z-index: -1; opacity: 0.5;">
        <div style="position: absolute; top: 10px; left: 5px; width: 15px; height: 20px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; transform: rotate(-45deg); transform-origin: 0 100%;"></div>
        <div style="position: absolute; top: 10px; right: 5px; width: 15px; height: 20px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; transform: rotate(45deg); transform-origin: 100% 100%;"></div>
    </div>

    <!-- Bentuk bintang -->
    <div style="position: absolute; bottom: 150px; right: 50px; z-index: -1; opacity: 0.6;">
        <div style="position: absolute; top: 0; left: 15px; width: 0; height: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 18px solid #fde6a2; transform: rotate(35deg);"></div>
        <div style="position: absolute; top: 0; left: 15px; width: 0; height: 0; border-left: 10px solid transparent; border-right: 10px solid transparent; border-bottom: 18px solid #fde6a2; transform: rotate(-35deg);"></div>
        <div style="position: absolute; top: 5px; left: 15px; width: 0; height: 0; border-left: 7px solid transparent; border-right: 7px solid transparent; border-top: 12px solid #fde6a2; transform: rotate(35deg);"></div>
    </div>

    <!-- Titik-titik pola melengkung -->
    <div style="position: absolute; top: 80px; left: 200px; width: 3px; height: 3px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 90px; left: 205px; width: 3px; height: 3px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 95px; left: 215px; width: 3px; height: 3px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 90px; left: 225px; width: 3px; height: 3px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 80px; left: 235px; width: 3px; height: 3px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    @endif

    <table style="border-collapse: collapse; width: 100%; margin-bottom: 10px;">
        <tr>
            <th colspan="4" style="border: 1px solid #000; padding: 4px; background-color: #f0f0f0; text-align: center;">
                <h3 class="center" style="margin: 0;">Laporan Perkembangan Anak Didik</h3>
            </th>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 3px;">Nama Sekolah</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }}</td>
            <td style="border: 1px solid #000; padding: 3px;">Kelas</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $kelas->nama_kelas ?? 'N/A' }}</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 3px;">Nama Siswa</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $student->nama_siswa ?? 'NAMA SISWA' }}</td>
            <td style="border: 1px solid #000; padding: 3px;">Fase</td>
            <td style="border: 1px solid #000; padding: 3px;">Fondasi</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 3px;">Semester / TA</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $semester->nama_semester ?? 'N/A' }} / {{ $tahun_ajaran ?? 'N/A'}}</td>
            <td style="border: 1px solid #000; padding: 3px;">Tinggi Badan</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $student->tinggi ?? 'N/A' }} cm</td>
        </tr>
        <tr>
            <td style="border: 1px solid #000; padding: 3px;">Guru Kelas</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $kelas->waliKelas->nama_guru ?? 'N/A' }}</td>
            <td style="border: 1px solid #000; padding: 3px;">Berat Badan</td>
            <td style="border: 1px solid #000; padding: 3px;">{{ $student->berat ?? 'N/A' }} kg</td>
        </tr>
    </table>

    @if(!empty($capaian_data))
        @foreach($capaian_data as $index => $capaian)
            @if($index > 0)
                <div class="page-break"></div>
            @endif

             <!-- Header Kops Surat - hanya tampil dari index 1 ke atas -->
            @if($index > 0)
            <div class="header-kops">
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <!-- Logo Kiri -->
                        <td style="width: 15%; text-align: center; vertical-align: middle;">
                            @php
                                $logoKiriSource = null;
                                $logoKiriType = 'png';

                                // Prioritaskan logo dari raport_template_setting
                                if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kiri)) {
                                    // Get the correct path based on environment
                                    if (env('APP_ENV') === 'production') {
                                        // In production, files are in public_html/storage/photos
                                        $logoKiriPath = base_path('../public_html/storage/photos/' . $raport_template_setting->logo_kop_kiri);
                                    } else {
                                        // In local, files are in storage/photos
                                        $logoKiriPath = storage_path('photos/' . $raport_template_setting->logo_kop_kiri);
                                    }
                                    if (file_exists($logoKiriPath)) {
                                        $logoKiriSource = $logoKiriPath;
                                        $logoKiriType = strtolower(pathinfo($logoKiriPath, PATHINFO_EXTENSION));
                                        if ($logoKiriType == 'jpg') $logoKiriType = 'jpeg';
                                    }
                                }

                                // Jika tidak ada logo dari setting, gunakan logo dinas-pendidikan-sukabumi default
                                if (!$logoKiriSource) {
                                    // Get the correct path based on environment
                                    if (env('APP_ENV') === 'production') {
                                        // In production, files are in public_html/storage/photos
                                        $defaultPath = base_path('../public_html/storage/photos/dinas-pendidikan-sukabumi.png');
                                    } else {
                                        // In local, files are in storage/photos
                                        $defaultPath = storage_path('photos/dinas-pendidikan-sukabumi.png');
                                    }
                                    if (file_exists($defaultPath)) {
                                        $logoKiriSource = $defaultPath;
                                        $logoKiriType = 'png';
                                    }
                                }
                            @endphp

                            @if($logoKiriSource)
                                @php
                                    $imageData = base64_encode(file_get_contents($logoKiriSource));
                                    $src = 'data:image/' . $logoKiriType . ';base64,' . $imageData;
                                @endphp
                                <img src="{{ $src }}" alt="Logo Kiri" style="width: 80px; height: auto;">
                            @endif
                        </td>

                        <!-- Tengah - Judul Header -->
                        <td style="width: 70%; text-align: center; vertical-align: middle;">
                            <div class="judul-header">{{ $raport_template_setting->judul_kop_surat ?? 'DINAS PENDIDIKAN KABUPATEN SUKABUMI' }}</div>
                            <div class="judul-header-tk">{{ $school_profile->nama_sekolah ?? '' }}</div>
                            <div class="sub-judul">{{ $school_profile->alamat_sekolah ?? '' }} {{ $school_profile->desa ?? 'Bojong Asih' }} {{ $school_profile->kecamatan ?? 'Parakansalak' }}</div>
                            <div class="sub-judul">Kabupaten {{ $school_profile->kabupaten ?? 'Sukabumi' }} {{ $school_profile->provinsi ?? 'Jawa Barat' }}</div>
                            <div class="email">Email : {{ $school_profile->email ?? 'tkirsyadulathfal@gmail.com' }}</div>
                        </td>

                        <!-- Logo Kanan -->
                        <td style="width: 15%; text-align: center; vertical-align: middle;">
                            @php
                                $logoKananSource2 = null;
                                $logoKananType2 = 'png';

                                // Prioritaskan logo dari raport_template_setting
                                if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kanan)) {
                                    $imageData = PdfHelper::getImageBase64($raport_template_setting->logo_kop_kanan);
                                    if ($imageData) {
                                        $logoKananSource2 = $imageData['data'];
                                        $logoKananType2 = $imageData['type'];
                                    }
                                }

                                // Jika tidak ada logo dari setting, gunakan logo sekolah dari school profile
                                if (!$logoKananSource2 && !empty($school_profile->logo)) {
                                    $imageData = PdfHelper::getImageBase64($school_profile->logo);
                                    if ($imageData) {
                                        $logoKananSource2 = $imageData['data'];
                                        $logoKananType2 = $imageData['type'];
                                    }
                                }
                            @endphp

                            @if($logoKananSource2)
                                @php
                                    // If $logoKananSource2 is already base64 data (starts with 'data:'), use it directly
                                    if (strpos($logoKananSource2, 'data:') === 0) {
                                        $src2 = $logoKananSource2;
                                    } else {
                                        // Otherwise, encode it
                                        $imageData2 = base64_encode(file_get_contents($logoKananSource2));
                                        $src2 = 'data:image/' . $logoKananType2 . ';base64,' . $imageData2;
                                    }
                                @endphp
                                <img src="{{ $src2 }}" alt="Logo Kanan" style="width: 80px; height: auto;">
                            @endif
                        </td>
                    </tr>
                </table>
            </div>
            @endif
            
            <div style="border: 1px solid #000;">
                <!-- Pola Dekoratif untuk Halaman Capaian {{ $index + 1 }} -->
                @if($use_template_background)
                    @if($index == 1)
                    <!-- Pola untuk halaman capaian kedua -->
                    <div style="position: absolute; top: -20px; left: -15px; width: 75px; height: 75px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; top: 40px; right: -25px; width: 90px; height: 90px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: 120px; left: -30px; width: 65px; height: 65px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: -20px; right: 40px; width: 85px; height: 85px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

                    <!-- Setengah lingkaran -->
                    <div style="position: absolute; top: 180px; left: -18px; width: 55px; height: 110px; background-color: #d9c7f1; border-radius: 0 0 27px 27px; z-index: -1; opacity: 0.4;"></div>
                    <div style="position: absolute; top: 130px; right: -22px; width: 70px; height: 140px; background-color: #fde6a2; border-radius: 35px 35px 0 0; z-index: -1; opacity: 0.4;"></div>

                    <!-- Lingkaran kecil -->
                    <div style="position: absolute; top: 25px; left: 40px; width: 35px; height: 35px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
                    <div style="position: absolute; top: 160px; left: 60px; width: 32px; height: 32px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: 140px; right: 50px; width: 36px; height: 36px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: 60px; left: 70px; width: 34px; height: 34px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

                    <!-- Gelombang air horizontal -->
                    <div style="position: absolute; top: -10px; left: 0; width: 100%; height: 25px; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 12px; background-color: #f9c5d1; border-radius: 0 0 50% 50%;"></div>
                        <div style="position: absolute; top: 8px; left: 0; width: 100%; height: 10px; background-color: #d9c7f1; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
                        <div style="position: absolute; top: 15px; left: 0; width: 100%; height: 8px; background-color: #a7d8f0; border-radius: 0 0 50% 50%; opacity: 0.5;"></div>
                    </div>

                    <div style="position: absolute; bottom: -10px; left: 0; width: 100%; height: 25px; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 12px; background-color: #fde6a2; border-radius: 50% 50% 0 0;"></div>
                        <div style="position: absolute; bottom: 8px; left: 0; width: 100%; height: 10px; background-color: #f9c5d1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
                    </div>

                    <!-- Bentuk bintang -->
                    <div style="position: absolute; top: 80px; right: 80px; z-index: -1; opacity: 0.6;">
                        <div style="position: absolute; top: 0; left: 12px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-bottom: 20px solid #d9c7f1; transform: rotate(35deg);"></div>
                        <div style="position: absolute; top: 0; left: 12px; width: 0; height: 0; border-left: 12px solid transparent; border-right: 12px solid transparent; border-bottom: 20px solid #d9c7f1; transform: rotate(-35deg);"></div>
                        <div style="position: absolute; top: 5px; left: 12px; width: 0; height: 0; border-left: 8px solid transparent; border-right: 8px solid transparent; border-top: 14px solid #d9c7f1; transform: rotate(35deg);"></div>
                    </div>

                    <!-- Bentuk hati -->
                    <div style="position: absolute; bottom: 100px; left: 120px; z-index: -1; opacity: 0.5;">
                        <div style="position: absolute; top: 8px; left: 4px; width: 12px; height: 16px; background-color: #a7d8f0; border-radius: 50% 50% 0 0; transform: rotate(-45deg); transform-origin: 0 100%;"></div>
                        <div style="position: absolute; top: 8px; right: 4px; width: 12px; height: 16px; background-color: #a7d8f0; border-radius: 50% 50% 0 0; transform: rotate(45deg); transform-origin: 100% 100%;"></div>
                    </div>

                @elseif($index == 2)
                    <!-- Pola untuk halaman capaian ketiga -->
                    <div style="position: absolute; top: -25px; right: -20px; width: 80px; height: 80px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; top: 60px; left: -30px; width: 95px; height: 95px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: 140px; right: -35px; width: 70px; height: 70px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: -25px; left: 35px; width: 85px; height: 85px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

                    <!-- Setengah lingkaran -->
                    <div style="position: absolute; top: 170px; right: -20px; width: 60px; height: 120px; background-color: #a7d8f0; border-radius: 0 0 30px 30px; z-index: -1; opacity: 0.4;"></div>
                    <div style="position: absolute; top: 120px; left: -25px; width: 75px; height: 150px; background-color: #f9c5d1; border-radius: 37px 37px 0 0; z-index: -1; opacity: 0.4;"></div>

                    <!-- Lingkaran kecil -->
                    <div style="position: absolute; top: 35px; right: 60px; width: 38px; height: 38px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
                    <div style="position: absolute; top: 140px; right: 40px; width: 34px; height: 34px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: 120px; left: 45px; width: 36px; height: 36px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: 70px; right: 55px; width: 32px; height: 32px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

                    <!-- Gelombang air vertikal -->
                    <div style="position: absolute; top: 0; left: -18px; width: 32px; height: 100%; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; top: 50px; left: 0; width: 25px; height: 50px; background-color: #fde6a2; border-radius: 0 25px 25px 0;"></div>
                        <div style="position: absolute; top: 110px; left: 0; width: 20px; height: 40px; background-color: #a7d8f0; border-radius: 0 20px 20px 0; opacity: 0.7;"></div>
                        <div style="position: absolute; top: 160px; left: 0; width: 28px; height: 55px; background-color: #d9c7f1; border-radius: 0 28px 28px 0; opacity: 0.5;"></div>
                        <div style="position: absolute; top: 220px; left: 0; width: 22px; height: 45px; background-color: #f9c5d1; border-radius: 0 22px 22px 0; opacity: 0.6;"></div>
                    </div>

                    <div style="position: absolute; top: 0; right: -18px; width: 32px; height: 100%; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; top: 60px; right: 0; width: 25px; height: 45px; background-color: #d9c7f1; border-radius: 25px 0 0 25px;"></div>
                        <div style="position: absolute; top: 120px; right: 0; width: 20px; height: 35px; background-color: #fde6a2; border-radius: 20px 0 0 20px; opacity: 0.7;"></div>
                        <div style="position: absolute; top: 170px; right: 0; width: 28px; height: 50px; background-color: #f9c5d1; border-radius: 28px 0 0 28px; opacity: 0.5;"></div>
                        <div style="position: absolute; top: 230px; right: 0; width: 23px; height: 40px; background-color: #a7d8f0; border-radius: 23px 0 0 23px; opacity: 0.6;"></div>
                    </div>

                    <!-- Bentuk matahari kecil -->
                    <div style="position: absolute; top: 90px; left: 100px; z-index: -1; opacity: 0.5;">
                        <div style="position: absolute; top: 10px; left: 10px; width: 15px; height: 15px; background-color: #fde6a2; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 3px; left: 17px; width: 3px; height: 7px; background-color: #fde6a2;"></div>
                        <div style="position: absolute; top: 17px; left: 17px; width: 7px; height: 3px; background-color: #fde6a2;"></div>
                        <div style="position: absolute; top: 17px; left: 10px; width: 7px; height: 3px; background-color: #fde6a2;"></div>
                        <div style="position: absolute; top: 24px; left: 17px; width: 3px; height: 7px; background-color: #fde6a2;"></div>
                    </div>

                    <!-- Bentuk diamond -->
                    <div style="position: absolute; bottom: 80px; left: 130px; width: 25px; height: 25px; background-color: #d9c7f1; transform: rotate(45deg); opacity: 0.5; z-index: -1;"></div>

                    <!-- Titik-titik dekoratif -->
                    <div style="position: absolute; top: 200px; left: 150px; width: 3px; height: 3px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
                    <div style="position: absolute; top: 205px; left: 158px; width: 3px; height: 3px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; top: 200px; left: 166px; width: 3px; height: 3px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>

                @elseif($index == 3)
                    <!-- Pola untuk halaman capaian keempat -->
                    <div style="position: absolute; top: -20px; left: 25px; width: 85px; height: 85px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; top: 80px; right: -35px; width: 100px; height: 100px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: 160px; left: -40px; width: 75px; height: 75px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: -20px; right: -25px; width: 80px; height: 80px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

                    <!-- Setengah lingkaran -->
                    <div style="position: absolute; top: 190px; left: -22px; width: 65px; height: 130px; background-color: #fde6a2; border-radius: 32px 32px 0 0; z-index: -1; opacity: 0.4;"></div>
                    <div style="position: absolute; top: 140px; right: -28px; width: 75px; height: 150px; background-color: #d9c7f1; border-radius: 0 0 37px 37px; z-index: -1; opacity: 0.4;"></div>

                    <!-- Lingkaran kecil -->
                    <div style="position: absolute; top: 45px; left: 80px; width: 40px; height: 40px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
                    <div style="position: absolute; top: 170px; left: 55px; width: 36px; height: 36px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; bottom: 130px; right: 65px; width: 38px; height: 38px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
                    <div style="position: absolute; bottom: 75px; left: 85px; width: 35px; height: 35px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
                    <div style="position: absolute; top: 220px; right: 90px; width: 32px; height: 32px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

                    <!-- Gelombang air horizontal -->
                    <div style="position: absolute; top: -12px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 15px; background-color: #d9c7f1; border-radius: 0 0 50% 50%;"></div>
                        <div style="position: absolute; top: 10px; left: 0; width: 100%; height: 12px; background-color: #a7d8f0; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
                        <div style="position: absolute; top: 20px; left: 0; width: 100%; height: 8px; background-color: #fde6a2; border-radius: 0 0 50% 50%; opacity: 0.5;"></div>
                    </div>

                    <div style="position: absolute; bottom: -12px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
                        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 15px; background-color: #f9c5d1; border-radius: 50% 50% 0 0;"></div>
                        <div style="position: absolute; bottom: 10px; left: 0; width: 100%; height: 12px; background-color: #d9c7f1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
                        <div style="position: absolute; bottom: 20px; left: 0; width: 100%; height: 8px; background-color: #a7d8f0; border-radius: 50% 50% 0 0; opacity: 0.5;"></div>
                    </div>

                    <!-- Bentuk pohon kecil -->
                    <div style="position: absolute; top: 70px; right: 120px; z-index: -1; opacity: 0.5;">
                        <div style="position: absolute; top: 15px; left: 12px; width: 4px; height: 18px; background-color: #a7d8f0;"></div>
                        <div style="position: absolute; top: 8px; left: 6px; width: 16px; height: 16px; background-color: #a7d8f0; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 3px; left: 2px; width: 24px; height: 24px; background-color: #a7d8f0; border-radius: 50%;"></div>
                    </div>

                    <!-- Bentuk bunga kecil -->
                    <div style="position: absolute; bottom: 110px; right: 140px; z-index: -1; opacity: 0.5;">
                        <div style="position: absolute; top: 6px; left: 0; width: 12px; height: 12px; background-color: #f9c5d1; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 0; left: 6px; width: 12px; height: 12px; background-color: #f9c5d1; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 6px; left: 12px; width: 12px; height: 12px; background-color: #f9c5d1; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 12px; left: 6px; width: 12px; height: 12px; background-color: #f9c5d1; border-radius: 50%;"></div>
                        <div style="position: absolute; top: 8px; left: 8px; width: 8px; height: 8px; background-color: #fde6a2; border-radius: 50%;"></div>
                    </div>

                    <!-- Bentuk cross/X -->
                    <div style="position: absolute; top: 250px; left: 40px; z-index: -1; opacity: 0.5;">
                        <div style="position: absolute; top: 0; left: 0; width: 20px; height: 2px; background-color: #fde6a2; transform: rotate(45deg);"></div>
                        <div style="position: absolute; top: 0; left: 0; width: 20px; height: 2px; background-color: #fde6a2; transform: rotate(-45deg);"></div>
                    </div>

                    <!-- Bentuk plus/+ -->
                    <div style="position: absolute; bottom: 50px; left: 110px; z-index: -1; opacity: 0.6;">
                        <div style="position: absolute; top: 8px; left: 0; width: 16px; height: 2px; background-color: #d9c7f1;"></div>
                        <div style="position: absolute; top: 0; left: 8px; width: 2px; height: 20px; background-color: #d9c7f1;"></div>
                    </div>

                    <!-- Bulu-buru kecil -->
                    <div style="position: absolute; top: 180px; right: 160px; width: 2px; height: 12px; background-color: #fde6a2; transform: rotate(25deg); opacity: 0.7; z-index: -1;"></div>
                    <div style="position: absolute; top: 185px; right: 168px; width: 2px; height: 10px; background-color: #f9c5d1; transform: rotate(40deg); opacity: 0.6; z-index: -1;"></div>
                    <div style="position: absolute; top: 178px; right: 176px; width: 2px; height: 14px; background-color: #a7d8f0; transform: rotate(10deg); opacity: 0.7; z-index: -1;"></div>

                  @endif
                @endif
                @php
                    $color_class = 'section-title-green';
                    if($index == 1) $color_class = 'section-title-red';
                    elseif($index == 2) $color_class = 'section-title-blue';
                    elseif($index == 3) $color_class = 'section-title-yellow';
                @endphp
                <div class="{{ $color_class }}">{{ $capaian['nama_capaian'] }}</div>

                @if(!empty($capaian['sub_capaian']))
                <div style='padding: 10px;'>
                    <!-- Paragraf 1: Capaian yang sudah tercapai -->
                    <p style="text-align: justify; text-indent: 2em; line-height: 1.5; margin: 8px 0;">
                        Alhamdulillah di semester ini <span>{{ $student->nama_siswa ?? 'NAMA SISWA' }}</span> sudah mampu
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
                    </p>

                    <!-- Paragraf 2: Capaian yang perlu ditingkatkan guru -->
                    <p style="text-align: justify; text-indent: 2em; line-height: 1.5; margin: 8px 0;">
                        Di Semester depan, saya akan membantu ananda untuk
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
                    </p>

                    <!-- Paragraf 3: Capaian yang perlu ditingkatkan orangtua -->
                    <p style="text-align: justify; text-indent: 2em; line-height: 1.5; margin: 8px 0;">
                        Di rumah, ayah dan bunda dapat membantu ananda untuk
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
                    </p>
                </div>

                    <!-- Foto Kegiatan untuk capaian ini -->
                    <div class="{{ $color_class }}">Foto Kegiatan - {{ $capaian['nama_capaian'] }}</div>
                    <div class="photo-grid" style="padding: 10px; margin: 10px 0; min-height: 180px;">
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
                                        <td style="text-align: center; width: 33%; padding: 6px; vertical-align: top;">
                                            @php
                                                use App\Helpers\PdfHelper;
                                                // Get the correct image data using helper
                                                $imageData = PdfHelper::getImageBase64($foto->path);
                                                if ($imageData) {
                                                    $src = $imageData['data'];
                                                }
                                            @endphp
                                            @if($imageData)
                                                <img src="{{ $src }}"
                                                     alt="Foto Kegiatan {{ $capaian['nama_capaian'] }}"
                                                     style="width: 120px; height: 120px; border: 2px solid #333;">
                                            @else
                                                <div style="width: 120px; height: 120px; border: 2px dashed #ccc; margin: 0 auto; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 10px; text-align: center;">
                                                    Foto Tidak Ditemukan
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
                            <div style="text-align: center; color: #666; font-style: italic; padding: 25px;">
                                <table style="margin: 0 auto; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 0 10px 0 0;">
                                            <div style="width: 120px; height: 120px; border: 2px dashed #ccc; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 12px; text-align: center;">
                                                Belum Ada Foto
                                            </div>
                                        </td>
                                        <td style="padding: 0 10px 0 0;">
                                            <div style="width: 120px; height: 120px; border: 2px dashed #ccc; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 12px; text-align: center;">
                                                Belum Ada Foto
                                            </div>
                                        </td>
                                        <td style="padding: 0;">
                                            <div style="width: 120px; height: 120px; border: 2px dashed #ccc; background-color: #f9f9f9; line-height: 120px; color: #999; font-size: 12px; text-align: center;">
                                                Belum Ada Foto
                                            </div>
                                        </td>
                                    </tr>
                                </table>
                                <p style="margin-top: 20px;">Belum ada foto kegiatan untuk {{ strtolower($capaian['nama_capaian']) }}</p>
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
    <!-- Header Kops Surat -->
    <div class="header-kops">
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <!-- Logo Kiri -->
                <td style="width: 15%; text-align: center; vertical-align: middle;">
                    @php
                        $logoKiriSource = null;
                        $logoKiriType = 'png';

                        // Prioritaskan logo dari raport_template_setting
                        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kiri)) {
                            // Get the correct path based on environment
                            if (env('APP_ENV') === 'production') {
                                // In production, files are in public_html/storage/photos
                                $logoKiriPath = base_path('../public_html/storage/photos/' . $raport_template_setting->logo_kop_kiri);
                            } else {
                                // In local, files are in storage/photos
                                $logoKiriPath = storage_path('photos/' . $raport_template_setting->logo_kop_kiri);
                            }
                            if (file_exists($logoKiriPath)) {
                                $logoKiriSource = $logoKiriPath;
                                $logoKiriType = strtolower(pathinfo($logoKiriPath, PATHINFO_EXTENSION));
                                if ($logoKiriType == 'jpg') $logoKiriType = 'jpeg';
                            }
                        }

                        // Jika tidak ada logo dari setting, gunakan logo dinas-pendidikan-sukabumi default
                        if (!$logoKiriSource) {
                            $defaultPath = storage_path('app/photos/dinas-pendidikan-sukabumi.png');
                            if (file_exists($defaultPath)) {
                                $logoKiriSource = $defaultPath;
                                $logoKiriType = 'png';
                            }
                        }
                    @endphp

                    @if($logoKiriSource)
                        @php
                            $imageData = base64_encode(file_get_contents($logoKiriSource));
                            $src = 'data:image/' . $logoKiriType . ';base64,' . $imageData;
                        @endphp
                        <img src="{{ $src }}" alt="Logo Kiri" style="width: 80px; height: auto;">
                    @endif
                </td>

                <!-- Tengah - Judul Header -->
                <td style="width: 70%; text-align: center; vertical-align: middle;">
                    <div class="judul-header">{{ $raport_template_setting->judul_kop_surat ?? 'DINAS PENDIDIKAN KABUPATEN SUKABUMI' }}</div>
                    <div class="judul-header-tk">{{ $school_profile->nama_sekolah ?? '' }}</div>
                    <div class="sub-judul">{{ $school_profile->alamat_sekolah ?? '' }} {{ $school_profile->desa ?? 'Bojong Asih' }} {{ $school_profile->kecamatan ?? 'Parakansalak' }}</div>
                    <div class="sub-judul">Kabupaten {{ $school_profile->kabupaten ?? 'Sukabumi' }} {{ $school_profile->provinsi ?? 'Jawa Barat' }}</div>
                    <div class="email">Email : {{ $school_profile->email ?? 'tkirsyadulathfal@gmail.com' }}</div>
                </td>

                <!-- Logo Kanan -->
                <td style="width: 15%; text-align: center; vertical-align: middle;">
                    @php
                        $logoKananSource2 = null;
                        $logoKananType2 = 'png';

                        // Prioritaskan logo dari raport_template_setting
                        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->logo_kop_kanan)) {
                            $imageData = PdfHelper::getImageBase64($raport_template_setting->logo_kop_kanan);
                            if ($imageData) {
                                $logoKananSource2 = $imageData['data'];
                                $logoKananType2 = $imageData['type'];
                            }
                        }

                        // Jika tidak ada logo dari setting, gunakan logo sekolah dari school profile
                        if (!$logoKananSource2 && !empty($school_profile->logo)) {
                            $imageData = PdfHelper::getImageBase64($school_profile->logo);
                            if ($imageData) {
                                $logoKananSource2 = $imageData['data'];
                                $logoKananType2 = $imageData['type'];
                            }
                        }
                    @endphp

                    @if($logoKananSource2)
                        @php
                            // If $logoKananSource2 is already base64 data (starts with 'data:'), use it directly
                            if (strpos($logoKananSource2, 'data:') === 0) {
                                $src2 = $logoKananSource2;
                            } else {
                                // Otherwise, encode it
                                $imageData2 = base64_encode(file_get_contents($logoKananSource2));
                                $src2 = 'data:image/' . $logoKananType2 . ';base64,' . $imageData2;
                            }
                        @endphp
                        <img src="{{ $src2 }}" alt="Logo Kanan" style="width: 80px; height: auto;">
                    @endif
                </td>
            </tr>
        </table>
    </div>

    @if($use_template_background)
    <!-- Pola Dekoratif Halaman 6 -->
    <!-- Lingkaran besar -->
    <div style="position: absolute; top: -20px; right: -20px; width: 86px; height: 86px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; top: 90px; left: -30px; width: 96px; height: 96px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 220px; right: -40px; width: 74px; height: 74px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: -20px; left: 50px; width: 84px; height: 84px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>

    <!-- Setengah lingkaran -->
    <div style="position: absolute; top: 240px; right: -18px; width: 72px; height: 144px; background-color: #d9c7f1; border-radius: 0 0 36px 36px; z-index: -1; opacity: 0.4;"></div>
    <div style="position: absolute; top: 170px; left: -22px; width: 78px; height: 156px; background-color: #fde6a2; border-radius: 39px 39px 0 0; z-index: -1; opacity: 0.4;"></div>

    <!-- Lingkaran kecil tambahan -->
    <div style="position: absolute; top: 40px; left: 50px; width: 44px; height: 44px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.7;"></div>
    <div style="position: absolute; top: 150px; left: 80px; width: 38px; height: 38px; background-color: #f9c5d1; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; bottom: 160px; right: 70px; width: 42px; height: 42px; background-color: #d9c7f1; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>
    <div style="position: absolute; bottom: 80px; left: 90px; width: 36px; height: 36px; background-color: #fde6a2; border-radius: 50%; z-index: -1; opacity: 0.6;"></div>
    <div style="position: absolute; top: 280px; right: 100px; width: 40px; height: 40px; background-color: #a7d8f0; border-radius: 50%; z-index: -1; opacity: 0.5;"></div>

    <!-- Bentuk kupu-kupu -->
    <div style="position: absolute; top: 60px; right: 120px; z-index: -1; opacity: 0.5;">
        <!-- Badan -->
        <div style="position: absolute; top: 15px; left: 20px; width: 4px; height: 20px; background-color: #f9c5d1; border-radius: 50%;"></div>
        <!-- Sayap kiri -->
        <div style="position: absolute; top: 10px; left: 10px; width: 15px; height: 12px; background-color: #f9c5d1; border-radius: 50% 10% 50% 10%; transform: rotate(-20deg);"></div>
        <div style="position: absolute; top: 22px; left: 8px; width: 18px; height: 15px; background-color: #f9c5d1; border-radius: 10% 50% 10% 50%; transform: rotate(-20deg);"></div>
        <!-- Sayap kanan -->
        <div style="position: absolute; top: 10px; right: 10px; width: 15px; height: 12px; background-color: #f9c5d1; border-radius: 10% 50% 10% 50%; transform: rotate(20deg);"></div>
        <div style="position: absolute; top: 22px; right: 8px; width: 18px; height: 15px; background-color: #f9c5d1; border-radius: 50% 10% 50% 10%; transform: rotate(20deg);"></div>
    </div>

    <!-- Bentuk rumah -->
    <div style="position: absolute; bottom: 120px; right: 40px; z-index: -1; opacity: 0.6;">
        <div style="position: absolute; bottom: 0; left: 10px; width: 30px; height: 25px; background-color: #a7d8f0;"></div>
        <div style="position: absolute; bottom: 25px; left: 5px; width: 0; height: 0; border-left: 20px solid transparent; border-right: 20px solid transparent; border-bottom: 18px solid #d9c7f1;"></div>
        <div style="position: absolute; bottom: 8px; left: 18px; width: 14px; height: 14px; background-color: #fde6a2;"></div>
        <div style="position: absolute; bottom: 15px; left: 35px; width: 8px; height: 12px; background-color: #f9c5d1;"></div>
    </div>

    <!-- Gelombang air di samping -->
    <div style="position: absolute; top: 0; left: -15px; width: 35px; height: 100%; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 60px; left: 0; width: 28px; height: 45px; background-color: #fde6a2; border-radius: 0 28px 28px 0;"></div>
        <div style="position: absolute; top: 120px; left: 0; width: 22px; height: 38px; background-color: #a7d8f0; border-radius: 0 22px 22px 0; opacity: 0.7;"></div>
        <div style="position: absolute; top: 170px; left: 0; width: 32px; height: 52px; background-color: #d9c7f1; border-radius: 0 32px 32px 0; opacity: 0.5;"></div>
        <div style="position: absolute; top: 240px; left: 0; width: 25px; height: 42px; background-color: #f9c5d1; border-radius: 0 25px 25px 0; opacity: 0.6;"></div>
    </div>

    <!-- Gelombang air horizontal di atas dan bawah -->
    <div style="position: absolute; top: -8px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 15px; background-color: #d9c7f1; border-radius: 0 0 50% 50%;"></div>
        <div style="position: absolute; top: 10px; left: 0; width: 100%; height: 12px; background-color: #a7d8f0; border-radius: 0 0 50% 50%; opacity: 0.7;"></div>
        <div style="position: absolute; top: 18px; left: 0; width: 100%; height: 10px; background-color: #fde6a2; border-radius: 0 0 50% 50%; opacity: 0.5;"></div>
    </div>

    <div style="position: absolute; bottom: -8px; left: 0; width: 100%; height: 30px; z-index: -1; opacity: 0.3;">
        <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 15px; background-color: #f9c5d1; border-radius: 50% 50% 0 0;"></div>
        <div style="position: absolute; bottom: 10px; left: 0; width: 100%; height: 12px; background-color: #d9c7f1; border-radius: 50% 50% 0 0; opacity: 0.7;"></div>
        <div style="position: absolute; bottom: 18px; left: 0; width: 100%; height: 10px; background-color: #a7d8f0; border-radius: 50% 50% 0 0; opacity: 0.5;"></div>
    </div>

    <!-- Bentuk pelangi -->
    <div style="position: absolute; top: 100px; right: 60px; z-index: -1; opacity: 0.6;">
        <div style="position: absolute; top: 0; left: 0; width: 50px; height: 25px; background-color: #f9c5d1; border-radius: 50px 50px 0 0; border: 2px solid #f9c5d1;"></div>
        <div style="position: absolute; top: 3px; left: 3px; width: 44px; height: 20px; background-color: transparent; border-radius: 50px 50px 0 0; border: 2px solid #fde6a2;"></div>
        <div style="position: absolute; top: 6px; left: 6px; width: 38px; height: 15px; background-color: transparent; border-radius: 50px 50px 0 0; border: 2px solid #a7d8f0;"></div>
        <div style="position: absolute; top: 9px; left: 9px; width: 32px; height: 10px; background-color: transparent; border-radius: 50px 50px 0 0; border: 2px solid #d9c7f1;"></div>
    </div>

    <!-- Bentuk bulu-buru kecil -->
    <div style="position: absolute; top: 200px; left: 150px; width: 2px; height: 15px; background-color: #fde6a2; transform: rotate(30deg); opacity: 0.7; z-index: -1;"></div>
    <div style="position: absolute; top: 205px; left: 160px; width: 2px; height: 12px; background-color: #f9c5d1; transform: rotate(45deg); opacity: 0.6; z-index: -1;"></div>
    <div style="position: absolute; top: 198px; left: 170px; width: 2px; height: 18px; background-color: #a7d8f0; transform: rotate(15deg); opacity: 0.7; z-index: -1;"></div>
    <div style="position: absolute; top: 210px; left: 180px; width: 2px; height: 10px; background-color: #d9c7f1; transform: rotate(60deg); opacity: 0.6; z-index: -1;"></div>

    <!-- Bentuk diamond -->
    <div style="position: absolute; bottom: 200px; left: 140px; width: 28px; height: 28px; background-color: #fde6a2; transform: rotate(45deg); opacity: 0.5; z-index: -1;"></div>
    <div style="position: absolute; top: 300px; right: 140px; width: 22px; height: 22px; background-color: #a7d8f0; transform: rotate(45deg); opacity: 0.6; z-index: -1;"></div>
    @endif

    <h3 class="center">Catatan Perkembangan</h3>
    <!-- Buatkan table disini untuk mengisi catatan secara manual dengan kolom nya di isi titik-titik -->
     {{-- Catatan Siswa --}}
    <table style="width:100%; margin-top: 10px; margin-bottom: 10px; border: 1px solid #000;">
        <tr>
            <td style="padding: 4px; font-weight: bold; background:#6cc66c; text-align: center; border-bottom: 1px solid #000;">
                Catatan
            </td>
        </tr>
        <tr>
            <td style="padding: 15px; text-align: justify; line-height: 1.6; vertical-align: top;">
                @if($catatan_siswa && $catatan_siswa->catatan)
                    {!! nl2br(e($catatan_siswa->catatan)) !!}
                @else
                    <!-- <span style="font-style: italic; color: #000;">..............</span> -->
                    ..............................................................................................................................................................
                    ..............................................................................................................................................................
                    ..............................................................................................................................................................
                @endif
            </td>
        </tr>
    </table>

    <table class="attendance-table" style="width:40%;">
        <tr><td colspan="2" class="center bold" style="background:#6cc66c;">Ketidakhadiran</td></tr>
        <tr><td>Sakit</td><td>: {{ $kehadiran->sakit ?? '0' }}</td></tr>
        <tr><td>Izin</td><td>: {{ $kehadiran->izin ?? '0' }}</td></tr>
        <tr><td>Tanpa Keterangan</td><td>: {{ $kehadiran->tanpa_keterangan ?? '0' }}</td></tr>
    </table>

    @php
        // Tentukan tanggal cetak - prioritaskan dari raport_template_setting (sama seperti PAGE 4)
        if (isset($raport_template_setting) && $raport_template_setting && !empty($raport_template_setting->tanggal_penandatanganan)) {
            try {
                $tanggal_ttd2 = formatTanggalIndonesia($raport_template_setting->tanggal_penandatanganan);
            } catch (\Exception $e) {
                $tanggal_ttd2 = $tanggal_cetak; // fallback jika parsing gagal
            }
        } else {
            $tanggal_ttd2 = $tanggal_cetak; // fallback ke existing
        }
    @endphp

    <p style="text-align:right;">
        {{ $school_profile->kecamatan ?? 'N/A' }}, {{ $tanggal_ttd2 }} <br><br>
        <!-- Guru Kelas <br><b><u>{{ $kelas->waliKelas->nama_guru ?? 'NAMA GURU' }}</u></b><br><br>
        Kepala {{ $school_profile->nama_sekolah ?? 'TK IRSYADUL ATHFAL' }} <br><b><u>{{ $school_profile->nama_kepala_sekolah ?? 'Siti Djulaiha, S.Pd' }}</u></b> -->
    </p>

    <table style="width:100%; margin-top: 15px;">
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

                 <p style="margin-top: 60px;">
                    <span><b><u>
                        @if($kelas->guruPendamping)
                            {{ $kelas->waliKelas->nama_guru ?? '' }} / {{ $kelas->guruPendamping->nama_guru }}
                        @else
                            {{ $kelas->waliKelas->nama_guru ?? '' }}
                        @endif
                    </u></b><span> </br>
                    <span><b>
                        @if($kelas->guruPendamping)
                            {{ $kelas->waliKelas->nip ?? $kelas->waliKelas->nuptk ?? '' }} / {{ $kelas->guruPendamping->nip ?? $kelas->guruPendamping->nuptk }}
                        @else
                            {{ $kelas->waliKelas->nip ?? $kelas->waliKelas->nuptk ?? '' }}
                        @endif
                    </b></span>
                </p>
                <!-- <p style="margin-top: 60px;"><b><u>{{ $kelas->waliKelas->nama_guru ?? '' }}</u></b></p>
                <p style="margin-top: 0; margin-bottom: 0; line-height: 1;"><b>{{ $kelas->waliKelas->nip ?? $kelas->waliKelas->nuptk ?? '' }}</b></p> -->
            </td>
        </tr>
    </table>

    <div style="text-align: center; margin-top: 30px;">
        <p>
            Mengetahui </br>
            <span>Kepala {{ $school_profile->nama_sekolah ?? '' }}</sapn>
        </p>
        
        <h4 style="margin-top: 60px;"><u>{{ $school_profile->nama_kepala_sekolah ?? '' }}</u></h4>
        <h4 style="margin-top: 0;"><b>{{ $school_profile->nip ?? $school_profile->nuptk ?? '' }}</b></h4>
    </div>
    
</div>

</body>
</html>