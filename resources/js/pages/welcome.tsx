import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpenText, GraduationCap, Users, Award, Clock, Shield, Heart, Sparkles, Palette, Music, BookOpen, Star, PencilIcon, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>
            <div className="min-h-screen bg-[#f5f6fa] flex flex-col">
                {/* Navbar */}
                <nav className="w-full flex items-center justify-between px-4 sm:px-6 lg:px-10 py-4 sm:py-6 z-50 bg-white shadow-sm lg:bg-transparent lg:shadow-none lg:mb-6">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#2d3a8c] text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md">
                            <BookOpenText />
                        </div>
                        <span className="text-[#2d3a8c] text-xl sm:text-2xl font-extrabold tracking-wide select-none">e-Rapor TK</span>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-6 xl:gap-8 text-[#2d3a8c] text-base font-medium">
                        <a href="#home" className="hover:text-[#4f5bd5] transition">Home</a>
                        <a href="#about" className="hover:text-[#4f5bd5] transition">Tentang</a>
                        <a href="#fitur" className="hover:text-[#4f5bd5] transition">Fitur</a>
                        <a href="#testimoni" className="hover:text-[#4f5bd5] transition">Testimoni</a>
                        {/* <a href="#bantuan" className="hover:text-[#4f5bd5] transition">Bantuan</a> */}
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="ml-4 xl:ml-6 rounded-full bg-[#2d3a8c] text-white font-semibold px-4 xl:px-6 py-2 shadow hover:bg-[#4f5bd5] transition"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="ml-4 xl:ml-6 rounded-full bg-[#2d3a8c] text-white font-semibold px-4 xl:px-6 py-2 shadow-lg hover:bg-[#4f5bd5] transition text-sm xl:text-base"
                            >
                                Log in
                            </Link>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="lg:hidden p-2 rounded-md text-[#2d3a8c] hover:bg-gray-100 transition-colors"
                        aria-label="Toggle menu"
                    >
                        {isMobileMenuOpen ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <Menu className="h-6 w-6" />
                        )}
                    </button>
                </nav>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="lg:hidden fixed inset-0 top-0 z-40 bg-white">
                        {/* Backdrop blur effect */}
                        <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
                        <div className="flex flex-col h-full">
                            {/* Mobile Menu Header */}
                            <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-white shadow-lg border-b border-gray-200 relative z-50">
                                <div className="flex items-center gap-2">
                                    <div className="bg-[#2d3a8c] text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md">
                                        <BookOpenText />
                                    </div>
                                    <span className="text-[#2d3a8c] text-xl font-extrabold tracking-wide select-none">e-Rapor TK</span>
                                </div>
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 rounded-md text-[#2d3a8c] hover:bg-gray-100 transition-colors"
                                    aria-label="Close menu"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            {/* Mobile Menu Links */}
                            <div className="flex-1 px-4 sm:px-6 py-6 bg-[#f5f6fa] relative z-40">
                                <div className="flex flex-col gap-4">
                                    <a
                                        href="#home"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-[#2d3a8c] text-lg font-medium hover:text-[#4f5bd5] transition py-2 border-b border-gray-200"
                                    >
                                        Home
                                    </a>
                                    <a
                                        href="#about"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-[#2d3a8c] text-lg font-medium hover:text-[#4f5bd5] transition py-2 border-b border-gray-200"
                                    >
                                        Tentang
                                    </a>
                                    <a
                                        href="#fitur"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-[#2d3a8c] text-lg font-medium hover:text-[#4f5bd5] transition py-2 border-b border-gray-200"
                                    >
                                        Fitur
                                    </a>
                                    <a
                                        href="#testimoni"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="text-[#2d3a8c] text-lg font-medium hover:text-[#4f5bd5] transition py-2 border-b border-gray-200"
                                    >
                                        Testimoni
                                    </a>
                                    {/* <a href="#bantuan" className="text-[#2d3a8c] text-lg font-medium hover:text-[#4f5bd5] transition py-2 border-b border-gray-200">
                                        Bantuan
                                    </a> */}

                                    {/* Mobile CTA Button */}
                                    <div className="mt-8 pt-4">
                                        {auth.user ? (
                                            <Link
                                                href={route('dashboard')}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="block w-full text-center rounded-full bg-[#2d3a8c] text-white font-semibold px-6 py-3 shadow hover:bg-[#4f5bd5] transition"
                                            >
                                                Dashboard
                                            </Link>
                                        ) : (
                                            <Link
                                                href={route('login')}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="block w-full text-center rounded-full bg-[#2d3a8c] text-white font-semibold px-6 py-3 shadow-lg hover:bg-[#4f5bd5] transition"
                                            >
                                                Log in
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
                {/* Main Content */}
                <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-8 px-6 md:px-16 py-8">
                    {/* Left: Text */}
                    <div className="flex-1 flex flex-col items-start justify-center max-w-xl">
                        <h1 className="text-4xl md:text-6xl font-extrabold text-[#2d3a8c] mb-6 leading-tight">Mudah dan Cepat Kelola Rapor Siswa</h1>
                        <p className="text-lg md:text-xl text-[#5a5a89] mb-8">Platform e-Rapor TK untuk memudahkan guru dan sekolah dalam mengelola, mengisi, dan membagikan rapor siswa secara digital. Praktis, efisien, dan terintegrasi!</p>
                        <Link
                            href={auth.user ? route('dashboard') : route('login')}
                            className="rounded-full bg-[#2d3a8c] text-white font-semibold px-8 py-4 shadow-lg hover:bg-[#4f5bd5] transition text-lg"
                        >
                            {auth.user ? 'Masuk ke Dashboard' : 'Mulai Sekarang'}
                        </Link>
                    </div>
                    {/* Right: Illustration & Cards */}
                    <div className="flex-1 flex flex-col items-center justify-center relative w-full max-w-xl mt-12 lg:mt-0 group">
                        {/* Background Card*/}
                        <div className="absolute  w-[340px] h-[400px] rounded-3xl bg-[#e6e9f5] shadow-xl -rotate-6 z-0 transition-transform duration-500 group-hover:-rotate-12 group-hover:-translate-x-2 group-hover:-translate-y-2"></div>
                        {/* Main Illustration */}
                        <div className="relative z-10 w-[320px] h-[380px] rounded-3xl overflow-hidden shadow-xl bg-[#e6e9f5] flex items-end justify-center rotate-6 transition-transform duration-500 group-hover:rotate-12 group-hover:translate-x-2 group-hover:-translate-y-2">
                            <img src="/storage/photos/teacher.jpeg" alt="teacher-image" className="w-full h-full object-cover object-center" />
                        </div>
                    </div>
                </div>

                <section id="about" className="py-20 px-6 md:px-16 bg-gradient-to-br from-pink-50 via-blue-50 to-purple-50">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-bold text-[#2d3a8c] mb-6">Tentang e-Rapor TK</h2>
                            <p className="text-xl text-[#5a5a89] max-w-3xl mx-auto">
                                Platform digital yang dirancang khusus untuk membantu guru dan sekolah Taman Kanak-kanak dalam mengelola penilaian perkembangan anak dengan cara yang menyenangkan dan efisien.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="space-y-8">
                                <div className="flex items-start gap-4">
                                    <div className="bg-green-100 p-3 rounded-full">
                                        <Clock className="w-6 h-6 text-green-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-semibold text-[#2d3a8c] mb-2">Hemat Waktu & Efisien</h3>
                                        <p className="text-[#5a5a89]">Dapat mengurangi waktu administrasi, proses pembuatan rapor yang biasanya memakan waktu lama kini dapat selesai dalam hitungan jam dengan sistem otomasi yang cepat.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="bg-blue-100 p-3 rounded-full">
                                        <PencilIcon className="w-6 h-6 text-blue-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-semibold text-[#2d3a8c] mb-2">Simple & Mudah</h3>
                                        <p className="text-[#5a5a89]">Tampilan pengguna yang simple mumudahkan dalam mengelola data siswa, input nilai siswa, dan cetak rapor.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="bg-purple-100 p-3 rounded-full">
                                        <Users className="w-6 h-6 text-purple-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-semibold text-[#2d3a8c] mb-2">Kolaborasi Mudah</h3>
                                        <p className="text-[#5a5a89]">Wali kelas dapat langsung mengakses rapor anak dengan cepat. Komunikasi antara guru / wali kelas, sekolah, menjadi lebih mudah dengan integrasi yang mudah.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="relative">
                                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                                    <img src="/storage/photos/school-room.jpeg" alt="TK Classroom" className="w-full h-96 object-cover" />
                                    <div className="absolute inset-0"></div>
                                </div>
                                <div className="absolute -bottom-6 -right-6 bg-yellow-400 rounded-full p-4 shadow-lg">
                                    <Star className="w-8 h-8 text-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section Fitur */}
                <section id="fitur" className="py-20 px-6 md:px-16 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-bold text-[#2d3a8c] mb-6">Fitur Unggulan</h2>
                            <p className="text-xl text-[#5a5a89] max-w-3xl mx-auto">
                                Fitur-fitur lengkap untuk mendukung proses pembelajaran dan penilaian di Taman Kanak-kanak
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="group bg-gradient-to-br from-pink-100 to-pink-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-pink-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Users className="w-8 h-8 text-pink-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Manajemen Siswa</h3>
                                <p className="text-[#5a5a89] mb-4">Kelola data siswa dengan mudah, termasuk foto, identitas lengkap, dan informasi perkembangan anak.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                                        Data lengkap siswa
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                                        Foto siswa
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
                                        Import data Excel
                                    </li>
                                </ul>
                            </div>

                            <div className="group bg-gradient-to-br from-blue-100 to-blue-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-blue-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Award className="w-8 h-8 text-blue-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Penilaian Perkembangan</h3>
                                <p className="text-[#5a5a89] mb-4">Sistem penilaian holistik untuk mencatat perkembangan anak dalam berbagai aspek.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        Nilai akademik
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        Perkembangan sosial
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        Upload foto kegiatan
                                    </li>
                                </ul>
                            </div>

                            <div className="group bg-gradient-to-br from-green-100 to-green-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-green-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <BookOpen className="w-8 h-8 text-green-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Rapor Digital</h3>
                                <p className="text-[#5a5a89] mb-4">Buat rapor digital yang menarik dan komprehensif dengan mudah dan cepat.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        Template menarik
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        Export PDF
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        Download batch
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* <div className="grid md:grid-cols-3 gap-8 mt-8">
                            <div className="group bg-gradient-to-br from-yellow-100 to-yellow-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-yellow-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Palette className="w-8 h-8 text-yellow-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Kreativitas & Seni</h3>
                                <p className="text-[#5a5a89] mb-4">Dokumentasikan perkembangan kreativitas dan seni anak melalui foto dan catatan.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                                        Galeri karya anak
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                                        Portfolio seni
                                    </li>
                                </ul>
                            </div>

                            <div className="group bg-gradient-to-br from-purple-100 to-purple-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-purple-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Music className="w-8 h-8 text-purple-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Aktivitas Musik</h3>
                                <p className="text-[#5a5a89] mb-4">Pantau perkembangan anak dalam aktivitas musik dan gerakan.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                        Catatan aktivitas
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                                        Video dokumentasi
                                    </li>
                                </ul>
                            </div>

                            <div className="group bg-gradient-to-br from-red-100 to-red-50 p-8 rounded-2xl hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                                <div className="bg-red-200 w-16 h-16 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                    <Clock className="w-8 h-8 text-red-600" />
                                </div>
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-4">Kehadiran Otomatis</h3>
                                <p className="text-[#5a5a89] mb-4">Sistem pencatatan kehadiran yang mudah dan efisien untuk setiap siswa.</p>
                                <ul className="space-y-2 text-sm text-[#5a5a89]">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                                        Presensi harian
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                                        Laporan kehadiran
                                    </li>
                                </ul>
                            </div>
                        </div> */}
                    </div>
                </section>

                {/* Section Testimoni */}
                <section id="testimoni" className="py-20 px-6 md:px-16 bg-white">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-bold text-[#2d3a8c] mb-6">Apa Kata Mereka?</h2>
                            <p className="text-xl text-[#5a5a89] max-w-3xl mx-auto">
                                Dengarkan pengalaman positif dari guru dan sekolah yang telah menggunakan e-Rapor TK
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Testimoni 1 */}
                            <div className="relative">
                                <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                                            B
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-[#2d3a8c] text-lg">Bu Indah</h4>
                                            <p className="text-[#5a5a89] text-sm">Kepala Sekolah TK Melati</p>
                                        </div>
                                        <div className="flex text-yellow-400">
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 bg-pink-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                                <span className="text-pink-600 text-sm font-bold">B</span>
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-pink-50 rounded-2xl rounded-tl-none p-4 shadow-sm">
                                                    <p className="text-[#2d3a8c] text-sm leading-relaxed">
                                                        "e-Rapor TK benar-benar mempermudah kerja kami! Sangat intuitif dan membantu sekali dalam mengelola penilaian siswa. Terima kasih! 🌟"
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Testimoni 2 */}
                            <div className="relative">
                                <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                                            P
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-[#2d3a8c] text-lg">Pak Ahmad</h4>
                                            <p className="text-[#5a5a89] text-sm">Guru TK Nusantara</p>
                                        </div>
                                        <div className="flex text-yellow-400">
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                                <span className="text-blue-600 text-sm font-bold">P</span>
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-blue-50 rounded-2xl rounded-tl-none p-4 shadow-sm">
                                                    <p className="text-[#2d3a8c] text-sm leading-relaxed">
                                                        "Platform yang luar biasa! Fitur import data Excel sangat membantu. Sekarang saya bisa fokus mengajar daripada administrative work. 👏"
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Testimoni 3 */}
                            <div className="relative">
                                <div className="bg-gradient-to-br from-purple-100 to-purple-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md">
                                            S
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-[#2d3a8c] text-lg">Bu Siti</h4>
                                            <p className="text-[#5a5a89] text-sm">Wali Kelas TK Ceria</p>
                                        </div>
                                        <div className="flex text-yellow-400">
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                            <Star className="w-4 h-4 fill-current" />
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl p-4 shadow-sm">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                                <span className="text-purple-600 text-sm font-bold">S</span>
                                            </div>
                                            <div className="flex-1">
                                                <div className="bg-purple-50 rounded-2xl rounded-tl-none p-4 shadow-sm">
                                                    <p className="text-[#2d3a8c] text-sm leading-relaxed">
                                                        "Template rapor sangat menarik dan orang tua siswa suka! Export PDF mudah dan hasilnya profesional. Highly recommended! 💯"
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 text-center">
                            <div className="bg-gradient-to-r from-[#2d3a8c] to-[#4f5bd5] rounded-2xl p-8 shadow-lg max-w-3xl mx-auto text-white">
                                <h3 className="text-2xl font-bold mb-4">Bergabunglah dengan Ratusan Sekolah TK</h3>
                                <p className="mb-6 opacity-90">Telah membantu lebih dari 100+ sekolah TK di seluruh Indonesia dalam mengelola rapor digital</p>
                                <div className="flex justify-center gap-8 flex-wrap">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold">100+</div>
                                        <div className="text-sm opacity-80">Sekolah TK</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold">10K+</div>
                                        <div className="text-sm opacity-80">Siswa</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section Bantuan */}
                {/* <section id="bantuan" className="py-20 px-6 md:px-16 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl md:text-5xl font-bold text-[#2d3a8c] mb-6">Bantuan & Dukungan</h2>
                            <p className="text-xl text-[#5a5a89] max-w-3xl mx-auto">
                                Kami siap membantu Anda dalam menggunakan e-Rapor TK dengan maksimal
                            </p>
                        </div>

                        <div className="flex justify-center">
                            <div className="bg-white rounded-2xl p-8 shadow-lg">
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-6 flex items-center gap-3">
                                    <Shield className="w-6 h-6 text-indigo-500" />
                                    Panduan Penggunaan
                                </h3>
                                <div className="space-y-4">
                                    <div className="border-l-4 border-indigo-400 pl-4">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-1">Memulai e-Rapor TK</h4>
                                        <p className="text-[#5a5a89] text-sm">Panduan lengkap untuk memulai menggunakan platform e-Rapor TK</p>
                                    </div>
                                    <div className="border-l-4 border-purple-400 pl-4">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-1">Input Data Siswa</h4>
                                        <p className="text-[#5a5a89] text-sm">Cara mudah menginput data siswa secara manual atau melalui import Excel</p>
                                    </div>
                                    <div className="border-l-4 border-pink-400 pl-4">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-1">Mengisi Nilai</h4>
                                        <p className="text-[#5a5a89] text-sm">Tutorial lengkap pengisian nilai dan upload foto kegiatan siswa</p>
                                    </div>
                                    <div className="border-l-4 border-yellow-400 pl-4">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-1">Cetak Rapor</h4>
                                        <p className="text-[#5a5a89] text-sm">Panduan mencetak rapor dalam format PDF atau DOC</p>
                                    </div>
                                </div>
                            </div> 

                            <div className="bg-white rounded-2xl p-8 shadow-lg w-1/2">
                                <h3 className="text-2xl font-bold text-[#2d3a8c] mb-6 flex items-center gap-3">
                                    <Heart className="w-6 h-6 text-pink-500" />
                                    Hubungi Kami
                                </h3>
                                <div className="space-y-6">
                                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl">
                                        <h4 className="font-semibold text-[#2d3a8c] mb-3">Butuh Bantuan?</h4>
                                        <p className="text-[#5a5a89] text-sm mb-4">Tim support kami siap membantu Anda</p>
                                        <div className="flex flex-col gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold">E</span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#2d3a8c]">Email</p>
                                                    <p className="text-[#5a5a89] text-sm">support@eraportk.com</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold">W</span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#2d3a8c]">WhatsApp</p>
                                                    <p className="text-[#5a5a89] text-sm">+62 812-3456-7890</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold">T</span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#2d3a8c]">Telepon</p>
                                                    <p className="text-[#5a5a89] text-sm">(021) 1234-5678</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section> */}

                {/* Footer */}
                <footer className="bg-gradient-to-br from-[#2d3a8c] to-[#1a2867] text-white">
                    <div className="max-w-6xl mx-auto px-6 md:px-16 py-12">
                        <div className="grid md:grid-cols-4 gap-8 mb-8">
                            {/* Logo dan Deskripsi */}
                            <div className="md:col-span-2">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="bg-white text-[#2d3a8c] flex size-10 items-center justify-center rounded-md">
                                        <BookOpenText />
                                    </div>
                                    <span className="text-2xl font-extrabold tracking-wide">e-Rapor TK</span>
                                </div>
                                <p className="text-gray-300 mb-6 max-w-md">
                                    Platform digital terpercaya untuk mengelola rapor TK dengan mudah, cepat, dan profesional. Mendukung pendidikan anak Indonesia menuju masa depan yang lebih baik.
                                </p>
                                <div className="flex gap-4">
                                    {/* <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition cursor-pointer">
                                        <span className="text-sm font-bold">f</span>
                                    </div>
                                    <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center hover:bg-pink-600 transition cursor-pointer">
                                        <span className="text-sm font-bold">ig</span>
                                    </div>
                                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center hover:bg-black transition cursor-pointer">
                                        <span className="text-sm font-bold">x</span>
                                    </div>
                                    <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition cursor-pointer">
                                        <span className="text-sm font-bold">yt</span>
                                    </div> */}
                                    <div className='flex items-center gap-2'>
                                        <img src="/storage/photos/Logo-IGTKI.png" alt="logo-tk" className="w-12 h-12" />
                                        <p>IGTK Kab Sukabumi</p>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Links */}
                            <div>
                                <h4 className="font-bold text-lg mb-4">Quick Links</h4>
                                <ul className="space-y-3">
                                    <li><a href="#home" className="text-gray-300 hover:text-white transition">Home</a></li>
                                    <li><a href="#about" className="text-gray-300 hover:text-white transition">Tentang</a></li>
                                    <li><a href="#fitur" className="text-gray-300 hover:text-white transition">Fitur</a></li>
                                    <li><a href="#bantuan" className="text-gray-300 hover:text-white transition">Bantuan</a></li>
                                </ul>
                            </div>

                            {/* Kontak */}
                            <div>
                                <h4 className="font-bold text-lg mb-4">Hubungi Kami</h4>
                                <ul className="space-y-3 text-gray-300">
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-red-400 rounded-full flex-shrink-0"></div>
                                        <span>fiqrihasan41@guru.sma.belajar.id</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        +62 857-7588-8873
                                    </li>
                                </ul>
                            </div>

                            {/* Developer Info */}
                            <div>
                                <h4 className="font-bold text-lg mb-4">Developer</h4>
                                <div className="text-sm text-gray-400 mb-3">Aplikasi oleh:</div>
                                <ul className="space-y-3 text-gray-300">
                                    <li className="flex items-center gap-2">
                                        {/* <div className="w-2 h-2 bg-purple-400 rounded-full"></div> */}
                                        <img src="/storage/photos/gmail.png" alt="logo-tk" className="w-[30px] h-[30px]" />
                                        <a href="mailto:devrumahkita@gmail.com" className="hover:text-white transition">
                                            devrumahkita@gmail.com
                                        </a>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        {/* <div className="w-2 h-2 bg-pink-400 rounded-full"></div> */}
                                        <img src="/storage/photos/instagram.png" alt="logo-tk" className="w-[33px] h-[32px]" />
                                        <a href="https://www.instagram.com/rumahkita_dev/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                                            @rumahkita_dev
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="border-t border-gray-600 pt-8">
                            <div className="flex flex-col md:flex-row justify-between items-center">
                                <p className="text-gray-300 text-sm mb-4 md:mb-0">
                                    © 2025 e-Rapor TK. All rights reserved.
                                </p>
                                <div className="flex gap-6 text-sm text-gray-300">
                                    <a href="#" className="hover:text-white transition">Privacy Policy</a>
                                    <a href="#" className="hover:text-white transition">Terms of Service</a>
                                    <a href="#" className="hover:text-white transition">Cookie Policy</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
