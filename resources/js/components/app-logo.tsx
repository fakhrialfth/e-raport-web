import { BookOpenText } from 'lucide-react';
import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="bg-[#2d3a8c] text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                <BookOpenText />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold text-[#2d3a8c]">e-Rapor TK</span>
            </div>
        </>
    );
}
