import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import {
    formatCurrency, formatDate, calcularIGV, calcularTotal,
    generateNumero, getEstadoBadgeClass,
} from '../utils/helpers';
import {
    Plus, Search, FileText, Eye, CheckCircle, XCircle,
    ShoppingCart, Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const emptyCliente = { nombre: '', ruc: '', email: '', telefono: '' };

export default function Quotations() {
    const { state, dispatch } = useApp();
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);
    const [showDetail, setShowDetail] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [cliente, setCliente] = useState(emptyCliente);
    const [items, setItems] = useState([]);
    const [notas, setNotas] = useState('');
    const [validezDias, setValidezDias] = useState(15);

    const productosActivos = state.productos.filter(p => p.activo);

    const cotizaciones = state.cotizaciones.filter(c => {
        const matchSearch = c.cliente?.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.numero?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchEstado = !filterEstado || c.estado === filterEstado;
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
        const numero = generateNumero('COT', state.cotizaciones);
        dispatch({
            type: 'ADD_COTIZACION',
            payload: {
                numero, cliente, items,
                subtotal, igv: calcularIGV(subtotal), total: calcularTotal(subtotal),
                validezDias: parseInt(validezDias), notas,
            },
        });
        setShowModal(false);
        resetForm();
    }

    function resetForm() {
        setCliente(emptyCliente);
        setItems([]);
        setNotas('');
        setValidezDias(15);
    }

    function handleAprobar(id) {
        dispatch({ type: 'APROBAR_COTIZACION', payload: id });
    }

    function handleRechazar(id) {
        dispatch({ type: 'RECHAZAR_COTIZACION', payload: id });
    }

    function convertirAVenta(cotizacion) {
        navigate('/ventas', { state: { fromCotizacion: cotizacion } });
    }

    const subtotalItems = items.reduce((s, i) => s + i.subtotal, 0);

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text" placeholder="Buscar cotización..." value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)} className="pl-9"
                        />
                    </div>
                    <button onClick={() => { resetForm(); setShowModal(true); }} className="btn btn-primary whitespace-nowrap">
                        <Plus size={16} /> <span className="hidden sm:inline">Nueva Cotización</span><span className="sm:hidden">Nueva</span>
                    </button>
                </div>
                <select value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)} className="sm:w-auto sm:min-w-[150px]">
                    <option value="">Todos los estados</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="aprobada">Aprobada</option>
                    <option value="rechazada">Rechazada</option>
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
                            <th>Total</th>
                            <th>Validez</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cotizaciones.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="text-center py-10">
                                    <FileText size={40} className="text-zinc-700 mx-auto mb-3" />
                                    <p className="text-sm text-zinc-500">No hay cotizaciones</p>
                                </td>
                            </tr>
                        ) : (
                            cotizaciones.map(c => (
                                <tr key={c.id}>
                                    <td className="font-mono text-wood-400 text-xs">{c.numero}</td>
                                    <td>
                                        <div>
                                            <p className="text-white font-medium">{c.cliente?.nombre}</p>
                                            <p className="text-xs text-zinc-500">{c.cliente?.ruc}</p>
                                        </div>
                                    </td>
                                    <td className="text-zinc-400">{formatDate(c.fecha)}</td>
                                    <td className="text-zinc-300">{c.items?.length || 0}</td>
                                    <td className="text-white font-semibold">{formatCurrency(c.total)}</td>
                                    <td className="text-zinc-400 text-xs">{c.validezDias} días</td>
                                    <td>
                                        <span className={`badge ${getEstadoBadgeClass(c.estado)}`}>{c.estado}</span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => setShowDetail(c)} className="btn-icon" title="Ver detalle">
                                                <Eye size={15} />
                                            </button>
                                            {c.estado === 'pendiente' && (
                                                <>
                                                    <button onClick={() => handleAprobar(c.id)} className="btn-icon text-emerald-400" title="Aprobar">
                                                        <CheckCircle size={15} />
                                                    </button>
                                                    <button onClick={() => handleRechazar(c.id)} className="btn-icon text-red-400" title="Rechazar">
                                                        <XCircle size={15} />
                                                    </button>
                                                </>
                                            )}
                                            {c.estado === 'aprobada' && (
                                                <button onClick={() => convertirAVenta(c)} className="btn-icon text-blue-400" title="Convertir a venta">
                                                    <ShoppingCart size={15} />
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
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nueva Cotización" maxWidth="800px">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="glass-card p-4">
                        <h4 className="text-sm font-semibold text-zinc-300 mb-3">Datos del Cliente</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Nombre / Razón Social</label>
                                <input value={cliente.nombre} onChange={(e) => setCliente(p => ({ ...p, nombre: e.target.value }))} required placeholder="Nombre del cliente" />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">RUC / DNI</label>
                                <input value={cliente.ruc} onChange={(e) => setCliente(p => ({ ...p, ruc: e.target.value }))} placeholder="20XXXXXXXXX" />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Email</label>
                                <input type="email" value={cliente.email} onChange={(e) => setCliente(p => ({ ...p, email: e.target.value }))} placeholder="email@ejemplo.com" />
                            </div>
                            <div>
                                <label className="text-xs text-zinc-400 mb-1 block">Teléfono</label>
                                <input value={cliente.telefono} onChange={(e) => setCliente(p => ({ ...p, telefono: e.target.value }))} placeholder="999 999 999" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-zinc-300">Productos</h4>
                            <button type="button" onClick={addItem} className="btn btn-secondary btn-sm">
                                <Plus size={14} /> Agregar producto
                            </button>
                        </div>
                        {items.length === 0 ? (
                            <p className="text-sm text-zinc-500 text-center py-4">Agrega productos a la cotización</p>
                        ) : (
                            <div className="space-y-2">
                                {items.map((item, idx) => (
                                    <div key={idx} className="p-2 rounded-lg bg-white/[0.02] space-y-2">
                                        <div className="flex items-center gap-2">
                                            <select value={item.productoId} onChange={(e) => updateItem(idx, 'productoId', e.target.value)} className="flex-1">
                                                {productosActivos.map(p => (
                                                    <option key={p.id} value={p.id}>{p.nombre} - {formatCurrency(p.precioUnitario)}</option>
                                                ))}
                                            </select>
                                            <button type="button" onClick={() => removeItem(idx)} className="btn-icon text-red-400 flex-shrink-0">
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input type="number" min="1" value={item.cantidad} onChange={(e) => updateItem(idx, 'cantidad', parseFloat(e.target.value) || 0)} className="w-20 text-center" placeholder="Cant." />
                                            <input type="number" step="0.01" value={item.precioUnitario} onChange={(e) => updateItem(idx, 'precioUnitario', parseFloat(e.target.value) || 0)} className="flex-1" placeholder="Precio" />
                                            <span className="text-white font-semibold text-sm whitespace-nowrap">{formatCurrency(item.subtotal)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {items.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-white/5 space-y-1 text-right">
                                <p className="text-sm text-zinc-400">Subtotal: <span className="text-white font-medium">{formatCurrency(subtotalItems)}</span></p>
                                <p className="text-sm text-zinc-400">IGV (18%): <span className="text-white font-medium">{formatCurrency(calcularIGV(subtotalItems))}</span></p>
                                <p className="text-lg text-wood-400 font-bold">Total: {formatCurrency(calcularTotal(subtotalItems))}</p>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Validez (días)</label>
                            <input type="number" min="1" value={validezDias} onChange={(e) => setValidezDias(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Notas</label>
                            <input value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Notas adicionales..." />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancelar</button>
                        <button type="submit" className="btn btn-primary">Crear Cotización</button>
                    </div>
                </form>
            </Modal>

            {/* Detail Modal */}
            <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title={`Cotización ${showDetail?.numero || ''}`} maxWidth="700px">
                {showDetail && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Cliente</p>
                                <p className="text-white font-medium">{showDetail.cliente?.nombre}</p>
                                <p className="text-xs text-zinc-400">{showDetail.cliente?.ruc}</p>
                            </div>
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Estado</p>
                                <span className={`badge ${getEstadoBadgeClass(showDetail.estado)}`}>{showDetail.estado}</span>
                                <p className="text-xs text-zinc-400 mt-1">Válida por {showDetail.validezDias} días</p>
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
                        <div className="text-right space-y-1 pt-2">
                            <p className="text-sm text-zinc-400">Subtotal: <span className="text-white">{formatCurrency(showDetail.subtotal)}</span></p>
                            <p className="text-sm text-zinc-400">IGV (18%): <span className="text-white">{formatCurrency(showDetail.igv)}</span></p>
                            <p className="text-lg text-wood-400 font-bold">Total: {formatCurrency(showDetail.total)}</p>
                        </div>
                        {showDetail.notas && (
                            <div className="glass-card p-3">
                                <p className="text-xs text-zinc-500 mb-1">Notas</p>
                                <p className="text-sm text-zinc-300">{showDetail.notas}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
}
