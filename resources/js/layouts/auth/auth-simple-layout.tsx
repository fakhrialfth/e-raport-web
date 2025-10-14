import AppLogoIcon from '@/components/app-logo-icon';
import { Link } from '@inertiajs/react';
import { BookOpenText, GraduationCap, Users, FileText, Award, School } from 'lucide-react';
import { type PropsWithChildren } from 'react';

interface AuthLayoutProps {
    name?: string;
    title?: string;
    description?: string;
}

export default function AuthSimpleLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    return (
        <div className="min-h-screen flex bg-gradient-to-br from-blue-50 to-indigo-100">
            {/* Left Side - Illustration */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="absolute inset-0">
                    <div className="absolute top-10 left-10 text-white/20">
                        <GraduationCap className="w-32 h-32" />
                    </div>
                    <div className="absolute top-40 right-20 text-white/20">
                        <Users className="w-24 h-24" />
                    </div>
                    <div className="absolute bottom-40 left-20 text-white/20">
                        <FileText className="w-28 h-28" />
                    </div>
                    <div className="absolute bottom-20 right-10 text-white/20">
                        <Award className="w-20 h-20" />
                    </div>
                </div>

                {/* Content */}
                <div className="relative z-10 flex flex-col justify-center items-center text-white p-12">
                    <div className="flex flex-col items-center mb-12">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm mb-6">
                            <BookOpenText className='h-10 w-10 text-white' />
                        </div>
                        <h1 className="text-4xl font-bold mb-4 text-center">e-Rapor TK</h1>
                        <p className="text-xl text-blue-100 text-center max-w-md">
                            Sistem manajemen rapor digital untuk taman kanak-kanak yang modern dan terintegrasi
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 max-w-md w-full">
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                            <School className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Profile Sekolah</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                            <Users className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Kelola Data Siswa</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                            <Award className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Capaian Pembelajaran</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                            <FileText className="w-8 h-8 mx-auto mb-2" />
                            <p className="text-sm">Cetak Raport</p>
                        </div>
                        
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 lg:p-12 bg-white">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden flex flex-col items-center gap-4 mb-8">
                        <Link href={route('home')} className="flex flex-col items-center gap-2 font-medium">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600">
                                <BookOpenText className='h-8 w-8 text-white' />
                            </div>
                            <span className="text-xl font-bold text-gray-900">e-Rapor TK</span>
                        </Link>
                    </div>

                    {/* Desktop Title */}
                    <div className="hidden lg:block mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Selamat Datang!</h2>
                        <p className="text-gray-600">{description}</p>
                    </div>

                    {children}

                    {/* Mobile Footer */}
                    <div className="lg:hidden mt-8 text-center text-sm text-gray-500">
                        <p>&copy; 2025 e-Rapor TK. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
