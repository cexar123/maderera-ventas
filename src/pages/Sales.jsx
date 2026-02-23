import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import {
    formatCurrency, formatDateTime, calcularIGV, calcularTotal,
    generateNumero, getEstadoBadgeClass,
} from '../utils/helpers';
import { metodosPago } from '../data/initialData';
import {
    Plus, Search, ShoppingCart, Eye, Ban, Receipt, Trash2,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const emptyCliente = { nombre: '', ruc: '', email: '', telefono: '' };

export default function Sales() {
    const { state, dispatch } = useApp();
    const location = useLocation();
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [showDetail, setShowDetail] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [cliente, setCliente] = useState(emptyCliente);
    const [items, setItems] = useState([]);
    const [metodoPago, setMetodoPago] = useState('Efectivo');
    const [cotizacionId, setCotizacionId] = useState(null);

    const productosActivos = state.productos.filter(p => p.activo);

    // Si viene de una cotización
    useEffect(() => {
        if (location.state?.fromCotizacion) {
            const cot = location.state.fromCotizacion;
            setCliente(cot.cliente || emptyCliente);
            setItems(cot.items || []);
            setCotizacionId(cot.id);
            setShowModal(true);
            // Limpiar state para evitar reload
            navigate(location.pathname, { replace: true, state: {} });
        }
    }, [location.state]);

    const ventas = state.ventas.filter(v => {
        const matchSearch = v.cliente?.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            v.numero?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchEstado = !filterEstado || v.estado === filterEstado;
        return matchSearch && matchEstado;
    }).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    function addItem() {
        if (productosActivos.length === 0) return;
        const p = productosActivos[0];
        setItems(prev => [...prev, {
            productoId: p.id, nombre: p.nombre,
            cantidad: 1, precioUnitario: p.precioUnitario,
            subtotal: p.precioUnitario,
        }]);
    }

    function updateItem(index, field, value) {
        setItems(prev => prev.map((item, i) => {
            if (i !== index) return item;
            const updated = { ...item, [field]: value };
            if (field === 'productoId') {
                const p = productosActivos.find(pr => pr.id === value);
                if (p) {
                    updated.nombre = p.nombre;
                    updated.precioUnitario = p.precioUnitario;
                    updated.subtotal = updated.cantidad * p.precioUnitario;
                }
            }
            if (field === 'cantidad' || field === 'precioUnitario') {
                updated.subtotal = (parseFloat(updated.cantidad) || 0) * (parseFloat(updated.precioUnitario) || 0);
            }
            return updated;
        }));
    }

    function removeItem(index) {
        setItems(prev => prev.filter((_, i) => i !== index));
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (items.length === 0) return alert('Agrega al menos un producto');
        const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
        const numero = generateNumero('VTA', state.ventas);
        dispatch({
            type: 'ADD_VENTA',
            payload: {
                numero, cliente, items, metodoPago,
                cotizacionId,
                subtotal, igv: calcularIGV(subtotal), total: calcularTotal(subtotal),
            },
        });
        setShowModal(false);
        resetForm();
    }

    function resetForm() {
        setCliente(emptyCliente);
        setItems([]);
        setMetodoPago('Efectivo');
        setCotizacionId(null);
    }

    function handleAnular(id) {
        if (confirm('¿Anular esta venta? Se restaurará el stock.')) {
            dispatch({ type: 'ANULAR_VENTA', payload: id });
        }
    }

    function generarFactura(venta) {
        const numero = generateNumero('F001', state.facturas);
        dispatch({
            type: 'ADD_FACTURA',
            payload: {
                numero, serie: 'F001',
                ventaId: venta.id, cliente: venta.cliente,
                items: venta.items,
                subtotal: venta.subtotal, igv: venta.igv, total: venta.total,
            },
        });
        navigate('/facturas');
    }

    const subtotalItems = items.reduce((s, i) => s + i.subtotal, 0);

    // Verificar si una venta ya tiene factura
    function tieneFactura(ventaId) {
        return state.facturas.some(f => f.ventaId === ventaId && f.estado !== 'anulada');
    }

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input type="text" placeholder="Buscar venta..." value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)} className="pl-9"
                        />
                    </div>
                    <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary whitespace-nowrap">
                        <Plus size={16} /> <span className="hidden sm:inline">Nueva Venta</span><span className="sm:hidden">Nueva</span>
                    </button>
                </div>
                <select value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)} className="sm:w-auto sm:min-w-[150px]">
                    <option value="">Todos los estados</option>
                    <option value="completada">Completada</option>
                    <option value="anulada">Anulada</option>
                </select>
            </div>

            {/* Table */}
            <div className="table-container glass-card">
                <table>
                    <thead>
                        <tr>
                            <th>Nº</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Items</th>
                            <th>Método Pago</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ventas.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center py-10">
                                    <ShoppingCart size={40} className="text-zinc-700 mx-auto mb-3" />
                                    <p className="text-sm text-zinc-500">No hay ventas registradas</p>
                                </td>
                            </tr>
                        ) : (
                            ventas.map(v => (
                                <tr key={v.id}>
                                    <td className="font-mono text-wood-400 text-xs">{v.numero}</td>
                                    <td>
                                        <div>
                                            <p className="text-white font-medium">{v.cliente?.nombre}</p>
                                            <p className="text-xs text-zinc-500">{v.cliente?.ruc}</p>
                                        </div>
                                    </td>
                                    <td className="text-zinc-400">{formatDateTime(v.fecha)}</td>
                                    <td className="text-zinc-300">{v.items?.length || 0}</td>
                                    <td className="text-zinc-400 text-xs">{v.metodoPago}</td>
                                    <td className="text-white font-semibold">{formatCurrency(v.total)}</td>
                                    <td>
                                        <span className={`badge ${getEstadoBadgeClass(v.estado)}`}>{v.estado}</span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => setShowDetail(v)} className="btn-icon" title="Ver detalle">
                                                <Eye size={15} />
                                            </button>
                                            {v.estado === 'completada' && !tieneFactura(v.id) && (
                                                <button onClick={() => generarFactura(v)} className="btn-icon text-purple-400" title="Generar factura">
                                                    <Receipt size={15} />
                                                </button>
                                            )}
                                            {v.estado === 'completada' && (
                                                <button onClick={() => handleAnular(v.id)} className="btn-icon text-red-400" title="Anular">
                                                    <Ban size={15} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Create Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={cotizacionId ? 'Venta desde Cotización' : 'Nueva Venta'} maxWidth="800px">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {cotizacionId && (
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                            <ShoppingCart size={16} className="text-blue-400" />
                            <p className="text-sm text-blue-300">Esta venta se genera desde una cotización aprobada</p>
                        </div>
                    )}

                    <div className="glass-card p-4">
                        <h4 className="text-sm font-semibold text-zinc-300 mb-3">Datos del Cliente</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Nombre / Razón Social</label>
                                <input value={cliente.nombre} onChange={(e) => setCliente(p => ({ ...p, nombre: e.target.value }))} required />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">RUC / DNI</label>
                                <input value={cliente.ruc} onChange={(e) => setCliente(p => ({ ...p, ruc: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Email</label>
                                <input type="email" value={cliente.email} onChange={(e) => setCliente(p => ({ ...p, email: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Teléfono</label>
                                <input value={cliente.telefono} onChange={(e) => setCliente(p => ({ ...p, telefono: e.target.value }))} />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-zinc-300">Productos</h4>
                            <button type="button" onClick={addItem} className="btn btn-secondary btn-sm">
                                <Plus size={14} /> Agregar
                            </button>
                        </div>
                        {items.length === 0 ? (
                            <p className="text-sm text-zinc-500 text-center py-4">Agrega productos a la venta</p>
                        ) : (
                            <div className="space-y-2">
                                {items.map((item, idx) => (
                                    <div key={idx} className="p-2 rounded-lg bg-white/[0.02] space-y-2">
                                        <div className="flex items-center gap-2">
                                            <select value={item.productoId} onChange={(e) => updateItem(idx, 'productoId', e.target.value)} className="flex-1">
                                                {productosActivos.map(p => (
                                                    <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stock})</option>
                                                ))}
                                            </select>
                                            <button type="button" onClick={() => removeItem(idx)} className="btn-icon text-red-400 flex-shrink-0">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input type="number" min="1" value={item.cantidad} onChange={(e) => updateItem(idx, 'cantidad', parseFloat(e.target.value) || 0)} className="w-20 text-center" />
                                            <input type="number" step="0.01" value={item.precioUnitario} onChange={(e) => updateItem(idx, 'precioUnitario', parseFloat(e.target.value) || 0)} className="flex-1" />
                                            <span className="text-white font-semibold text-sm whitespace-nowrap">{formatCurrency(item.subtotal)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {items.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/5 space-y-1 text-right">
                                <p className="text-sm text-zinc-400">Subtotal: <span className="text-white">{formatCurrency(subtotalItems)}</span></p>
                                <p className="text-sm text-zinc-400">IGV (18%): <span className="text-white">{formatCurrency(calcularIGV(subtotalItems))}</span></p>
                                <p className="text-lg text-wood-400 font-bold">Total: {formatCurrency(calcularTotal(subtotalItems))}</p>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="text-xs text-zinc-400 mb-1 block">Método de Pago</label>
                        <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                            {metodosPago.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Registrar Venta</button>
                    </div>
                </form>
            </Modal>

            {/* Detail Modal */}
            <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title={`Venta ${showDetail?.numero || ''}`} maxWidth="700px">
                {showDetail && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Cliente</p>
                                <p className="text-white font-medium text-sm">{showDetail.cliente?.nombre}</p>
                                <p className="text-xs text-zinc-400">{showDetail.cliente?.ruc}</p>
                            </div>
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Método de Pago</p>
                                <p className="text-white font-medium text-sm">{showDetail.metodoPago}</p>
                            </div>
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Estado</p>
                                <span className={`badge ${getEstadoBadgeClass(showDetail.estado)}`}>{showDetail.estado}</span>
                            </div>
                        </div>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr><th>Producto</th><th>Cant.</th><th>P.Unit.</th><th>Subtotal</th></tr>
                                </thead>
                                <tbody>
                                    {showDetail.items?.map((item, i) => (
                                        <tr key={i}>
                                            <td className="text-white">{item.nombre}</td>
                                            <td className="text-zinc-300">{item.cantidad}</td>
                                            <td className="text-zinc-300">{formatCurrency(item.precioUnitario)}</td>
                                            <td className="text-white font-medium">{formatCurrency(item.subtotal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-right space-y-1">
                            <p className="text-sm text-zinc-400">Subtotal: <span className="text-white">{formatCurrency(showDetail.subtotal)}</span></p>
                            <p className="text-sm text-zinc-400">IGV (18%): <span className="text-white">{formatCurrency(showDetail.igv)}</span></p>
                            <p className="text-lg text-wood-400 font-bold">Total: {formatCurrency(showDetail.total)}</p>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
