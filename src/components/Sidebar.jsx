import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    TreePine,
    FileText,
    ShoppingCart,
    Receipt,
    Package,
    X,
} from 'lucide-react';

const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/productos', label: 'Productos', icon: TreePine },
    { to: '/cotizaciones', label: 'Cotizaciones', icon: FileText },
    { to: '/ventas', label: 'Ventas', icon: ShoppingCart },
    { to: '/facturas', label: 'Facturación', icon: Receipt },
];

export default function Sidebar({ isOpen, onClose }) {
    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`
          fixed left-0 top-0 bottom-0 w-[260px] bg-[#13141b] border-r border-white/5
          flex flex-col z-50 transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}
            >
                {/* Logo */}
                <div className="p-5 lg:p-6 border-b border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-wood-400 to-wood-600 flex items-center justify-center shadow-lg shadow-wood-500/20">
                                <Package size={20} className="text-white" />
                            </div>
                            <div>
                                <h1 className="text-base lg:text-lg font-bold bg-gradient-to-r from-wood-300 to-wood-500 bg-clip-text text-transparent">
                                    MaderaGest
                                </h1>
                                <p className="text-[10px] text-zinc-500 tracking-widest uppercase">Sistema de Ventas</p>
                            </div>
                        </div>
                        {/* Close button on mobile */}
                        <button onClick={onClose} className="btn-icon lg:hidden">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 py-4 px-3 overflow-y-auto">
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-semibold px-3 mb-3">
                        Módulos
                    </p>
                    <ul className="space-y-1">
                        {links.map(({ to, label, icon: Icon }) => (
                            <li key={to}>
                                <NavLink
                                    to={to}
                                    end={to === '/'}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${isActive
                                            ? 'bg-wood-500/15 text-wood-400 shadow-sm'
                                            : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                                        }`
                                    }
                                >
                                    <Icon size={18} className="group-hover:scale-110 transition-transform" />
                                    {label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/5">
                    <div className="glass-card p-3">
                        <p className="text-xs text-zinc-400 font-medium">Maderera</p>
                        <p className="text-[10px] text-zinc-600 mt-0.5">v1.0.0 • Sistema de Ventas</p>
                    </div>
                </div>
            </aside>
        </>
    );
}
