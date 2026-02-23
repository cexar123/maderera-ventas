import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateTime } from '../utils/helpers';
import {
    TreePine,
    FileText,
    ShoppingCart,
    Receipt,
    TrendingUp,
    AlertTriangle,
    ArrowUpRight,
    Package,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const { state } = useApp();
    const { productos, cotizaciones, ventas, facturas } = state;

    const hoy = new Date().toDateString();
    const ventasHoy = ventas.filter(v => new Date(v.fecha).toDateString() === hoy && v.estado === 'completada');
    const totalVentasHoy = ventasHoy.reduce((sum, v) => sum + v.total, 0);
    const cotizacionesPendientes = cotizaciones.filter(c => c.estado === 'pendiente');
    const stockBajo = productos.filter(p => p.activo && p.stock < 50);
    const totalVentasMes = ventas
        .filter(v => {
            const d = new Date(v.fecha);
            const now = new Date();
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && v.estado === 'completada';
        })
        .reduce((sum, v) => sum + v.total, 0);

    const stats = [
        {
            label: 'Ventas Hoy',
            value: formatCurrency(totalVentasHoy),
            sub: `${ventasHoy.length} transacciones`,
            icon: ShoppingCart,
            color: 'from-emerald-500 to-emerald-600',
            shadowColor: 'shadow-emerald-500/20',
        },
        {
            label: 'Ventas del Mes',
            value: formatCurrency(totalVentasMes),
            sub: `${ventas.filter(v => v.estado === 'completada').length} totales`,
            icon: TrendingUp,
            color: 'from-wood-400 to-wood-600',
            shadowColor: 'shadow-wood-500/20',
        },
        {
            label: 'Cotizaciones Pendientes',
            value: cotizacionesPendientes.length,
            sub: `${cotizaciones.length} totales`,
            icon: FileText,
            color: 'from-amber-400 to-amber-600',
            shadowColor: 'shadow-amber-500/20',
        },
        {
            label: 'Productos Activos',
            value: productos.filter(p => p.activo).length,
            sub: `${stockBajo.length} con stock bajo`,
            icon: TreePine,
            color: 'from-blue-400 to-blue-600',
            shadowColor: 'shadow-blue-500/20',
        },
    ];

    const ventasRecientes = [...ventas]
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .slice(0, 5);

    return (
        <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="glass-card p-5 animate-fade-in"
                        style={{ animationDelay: `${i * 0.08}s` }}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">
                                    {stat.label}
                                </p>
                                <p className="text-2xl font-bold text-white mt-2">{stat.value}</p>
                                <p className="text-xs text-zinc-500 mt-1">{stat.sub}</p>
                            </div>
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} ${stat.shadowColor} shadow-lg flex items-center justify-center`}>
                                <stat.icon size={20} className="text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Ventas Recientes */}
                <div className="xl:col-span-2 glass-card p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-base font-bold text-white">Ventas Recientes</h3>
                        <Link to="/ventas" className="text-xs text-wood-400 hover:text-wood-300 flex items-center gap-1 transition">
                            Ver todas <ArrowUpRight size={12} />
                        </Link>
                    </div>
                    {ventasRecientes.length === 0 ? (
                        <div className="text-center py-10">
                            <ShoppingCart size={40} className="text-zinc-700 mx-auto mb-3" />
                            <p className="text-sm text-zinc-500">No hay ventas registradas aún</p>
                            <Link to="/ventas" className="btn btn-primary btn-sm mt-4 inline-flex">
                                Registrar primera venta
                            </Link>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nº</th>
                                        <th>Cliente</th>
                                        <th>Fecha</th>
                                        <th>Total</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ventasRecientes.map(v => (
                                        <tr key={v.id}>
                                            <td className="font-mono text-wood-400 text-xs">{v.numero}</td>
                                            <td className="text-white font-medium">{v.cliente?.nombre || '—'}</td>
                                            <td className="text-zinc-400">{formatDateTime(v.fecha)}</td>
                                            <td className="text-white font-semibold">{formatCurrency(v.total)}</td>
                                            <td>
                                                <span className={`badge ${v.estado === 'completada' ? 'badge-success' : 'badge-danger'}`}>
                                                    {v.estado}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Stock Bajo */}
                <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-base font-bold text-white">Stock Bajo</h3>
                        <Link to="/productos" className="text-xs text-wood-400 hover:text-wood-300 flex items-center gap-1 transition">
                            Ver todo <ArrowUpRight size={12} />
                        </Link>
                    </div>
                    {stockBajo.length === 0 ? (
                        <div className="text-center py-10">
                            <Package size={40} className="text-zinc-700 mx-auto mb-3" />
                            <p className="text-sm text-zinc-500">Todos los productos tienen stock suficiente</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {stockBajo.map(p => (
                                <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition">
                                    <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                                        <AlertTriangle size={14} className="text-red-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-white font-medium truncate">{p.nombre}</p>
                                        <p className="text-xs text-zinc-500">{p.tipo} • {p.especie}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-red-400">{p.stock}</p>
                                        <p className="text-[10px] text-zinc-600">{p.unidad}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="glass-card p-6">
                <h3 className="text-base font-bold text-white mb-4">Acciones Rápidas</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Link to="/productos" className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-wood-500/20 transition-all group">
                        <TreePine size={20} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-zinc-300">Nuevo Producto</span>
                    </Link>
                    <Link to="/cotizaciones" className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-wood-500/20 transition-all group">
                        <FileText size={20} className="text-amber-400 group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-zinc-300">Nueva Cotización</span>
                    </Link>
                    <Link to="/ventas" className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-wood-500/20 transition-all group">
                        <ShoppingCart size={20} className="text-blue-400 group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-zinc-300">Nueva Venta</span>
                    </Link>
                    <Link to="/facturas" className="flex items-center gap-3 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-wood-500/20 transition-all group">
                        <Receipt size={20} className="text-purple-400 group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-zinc-300">Ver Facturas</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
