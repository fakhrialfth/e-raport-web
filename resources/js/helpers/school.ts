import { usePage } from '@inertiajs/react';

export const useCurrentSchool = () => {
    const { props } = usePage();

    return {
        school: props.current_school,
        schoolId: props.current_school_id,
        schoolName: props.current_school?.nama_sekolah || 'Belum ada nama sekolah',
        npsn: props.current_school?.npsn || '',
        address: props.current_school?.alamat_sekolah || '',
    };
};

export const formatSchoolName = (school: any) => {
    return school?.nama_sekolah || 'Belum ada nama sekolah';
};