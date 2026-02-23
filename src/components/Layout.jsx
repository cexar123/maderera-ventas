import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { CalendarDays, Bell, Menu } from 'lucide-react';

const pageTitles = {
    '/': 'Dashboard',
    '/productos': 'Gestión de Productos',
    '/cotizaciones': 'Cotizaciones',
    '/ventas': 'Registro de Ventas',
    '/facturas': 'Facturación',
};

export default function Layout() {
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'MaderaGest';
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const today = new Intl.DateTimeFormat('es-PE', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(new Date());

    return (
        <div className="min-h-screen">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <main className="lg:ml-[260px] min-h-screen">
                {/* Header */}
                <header className="sticky top-0 z-30 glass border-b border-white/5">
                    <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-3 lg:py-4">
                        <div className="flex items-center gap-3">
                            {/* Hamburger button */}
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="btn-icon lg:hidden"
                                aria-label="Abrir menú"
                            >
                                <Menu size={22} />
                            </button>
                            <div>
                                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-white">{title}</h2>
                                <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
                                    <CalendarDays size={12} className="text-zinc-500" />
                                    <p className="text-xs text-zinc-500 capitalize">{today}</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3">
                            <button className="btn-icon relative">
                                <Bell size={18} />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-wood-500 rounded-full"></span>
                            </button>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-wood-400 to-wood-600 flex items-center justify-center text-white text-sm font-bold">
                                A
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content */}
                <div className="p-4 sm:p-6 lg:p-8 animate-fade-in">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
