import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpenText } from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>
            <div className="min-h-screen bg-[#f5f6fa] flex flex-col">
                {/* Navbar */}
                <nav className="w-full flex items-center justify-between px-10 py-6 z-20">
                    <div className="flex items-center gap-2">
                        <div className="bg-[#2d3a8c] text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md">
                            <BookOpenText />
                        </div>
                        <span className="text-[#2d3a8c] text-2xl font-extrabold tracking-wide select-none">e-Rapor TK</span>
                    </div>
                    <div className="flex items-center gap-8 text-[#2d3a8c] text-base font-medium">
                        <a href="#home" className="hover:text-[#4f5bd5] transition">Home</a>
                        <a href="#about" className="hover:text-[#4f5bd5] transition">Tentang</a>
                        <a href="#fitur" className="hover:text-[#4f5bd5] transition">Fitur</a>
                        <a href="#bantuan" className="hover:text-[#4f5bd5] transition">Bantuan</a>
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="ml-6 rounded-full bg-[#2d3a8c] text-white font-semibold px-6 py-2 shadow hover:bg-[#4f5bd5] transition"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href={route('login')}
                                className="ml-6 rounded-full bg-[#2d3a8c] text-white font-semibold px-6 py-2 shadow-lg hover:bg-[#4f5bd5] transition text-base"
                            >
                                Log in
                            </Link>
                        )}
                    </div>
                </nav>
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
                            <img src="https://media.istockphoto.com/id/1466593994/id/foto/wanita-muda-asia-cantik-berhijab-tersenyum-di-tempat-kerja-mengetik-mengoperasikan-komputer.jpg?s=612x612&w=0&k=20&c=Ei51wiE_6_vImcqQ7TiL8qx2dQtym8VD3oMEnLlsTiA=" alt="teacher-image" className="w-full h-full object-cover object-center" />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
