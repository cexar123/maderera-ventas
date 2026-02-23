import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import {
    formatCurrency, formatDate, formatDateTime, getEstadoBadgeClass,
} from '../utils/helpers';
import {
    Search, Receipt, Eye, Ban, Download, Printer, FileText,
} from 'lucide-react';

export default function Invoices() {
    const { state, dispatch } = useApp();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterEstado, setFilterEstado] = useState('');
    const [showDetail, setShowDetail] = useState(null);
    const invoiceRef = useRef(null);

    const facturas = state.facturas.filter(f => {
        const matchSearch = f.cliente?.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.numero?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchEstado = !filterEstado || f.estado === filterEstado;
        return matchSearch && matchEstado;
    }).sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    function handleAnular(id) {
        if (confirm('¿Anular esta factura?')) {
            dispatch({ type: 'ANULAR_FACTURA', payload: id });
        }
    }

    async function exportPDF() {
        if (!invoiceRef.current) return;
        try {
            const html2canvas = (await import('html2canvas')).default;
            const jsPDF = (await import('jspdf')).default;
            const canvas = await html2canvas(invoiceRef.current, {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = 210;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            pdf.save(`Factura_${showDetail?.numero || 'sin_numero'}.pdf`);
        } catch (err) {
            console.error('Error generating PDF:', err);
            alert('Error al generar el PDF');
        }
    }

    function handlePrint() {
        window.print();
    }

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 no-print">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input type="text" placeholder="Buscar factura..." value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)} className="pl-9"
                    />
                </div>
                <select value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)} className="sm:w-auto sm:min-w-[150px]">
                    <option value="">Todos los estados</option>
                    <option value="emitida">Emitida</option>
                    <option value="anulada">Anulada</option>
                </select>
            </div>

            {/* Table */}
            <div className="table-container glass-card no-print">
                <table>
                    <thead>
                        <tr>
                            <th>Serie-Nº</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Venta Ref.</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {facturas.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="text-center py-10">
                                    <Receipt size={40} className="text-zinc-700 mx-auto mb-3" />
                                    <p className="text-sm text-zinc-500">No hay facturas emitidas</p>
                                    <p className="text-xs text-zinc-600 mt-1">Las facturas se generan desde el módulo de Ventas</p>
                                </td>
                            </tr>
                        ) : (
                            facturas.map(f => (
                                <tr key={f.id}>
                                    <td className="font-mono text-wood-400 text-xs">{f.serie}-{f.numero}</td>
                                    <td>
                                        <div>
                                            <p className="text-white font-medium">{f.cliente?.nombre}</p>
                                            <p className="text-xs text-zinc-500">{f.cliente?.ruc}</p>
                                        </div>
                                    </td>
                                    <td className="text-zinc-400">{formatDate(f.fecha)}</td>
                                    <td className="text-zinc-500 text-xs font-mono">
                                        {state.ventas.find(v => v.id === f.ventaId)?.numero || '—'}
                                    </td>
                                    <td className="text-white font-semibold">{formatCurrency(f.total)}</td>
                                    <td>
                                        <span className={`badge ${getEstadoBadgeClass(f.estado)}`}>{f.estado}</span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => setShowDetail(f)} className="btn-icon" title="Ver factura">
                                                <Eye size={15} />
                                            </button>
                                            {f.estado === 'emitida' && (
                                                <button onClick={() => handleAnular(f.id)} className="btn-icon text-red-400" title="Anular">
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

            {/* Invoice Detail Modal */}
            <Modal isOpen={!!showDetail} onClose={() => setShowDetail(null)} title="Factura" maxWidth="800px">
                {showDetail && (
                    <div className="space-y-4">
                        {/* Action buttons */}
                        <div className="flex items-center gap-2 justify-end no-print">
                            <button onClick={exportPDF} className="btn btn-secondary btn-sm">
                                <Download size={14} /> Exportar PDF
                            </button>
                            <button onClick={handlePrint} className="btn btn-secondary btn-sm">
                                <Printer size={14} /> Imprimir
                            </button>
                        </div>

                        {/* Invoice Preview */}
                        <div ref={invoiceRef} style={{ background: 'white', color: '#1a1a1a', padding: '40px', borderRadius: '8px', fontFamily: 'Inter, system-ui, sans-serif' }}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', borderBottom: '3px solid #d6812b', paddingBottom: '20px' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                        <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #d6812b, #c46821)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <FileText size={24} color="white" />
                                        </div>
                                        <div>
                                            <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>MADERERA</h1>
                                            <p style={{ fontSize: '11px', color: '#888', letterSpacing: '2px', margin: 0 }}>SISTEMA DE VENTAS</p>
                                        </div>
                                    </div>
                                    <p style={{ fontSize: '12px', color: '#666', margin: '4px 0 0 0' }}>RUC: 20XXXXXXXXX</p>
                                    <p style={{ fontSize: '12px', color: '#666', margin: '2px 0 0 0' }}>Dirección: Av. Principal 123</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ background: '#fff8f0', border: '2px solid #d6812b', borderRadius: '8px', padding: '12px 20px', display: 'inline-block' }}>
                                        <p style={{ fontSize: '11px', color: '#d6812b', fontWeight: '600', margin: '0 0 4px 0' }}>FACTURA ELECTRÓNICA</p>
                                        <p style={{ fontSize: '16px', fontWeight: '800', color: '#1a1a1a', margin: 0 }}>{showDetail.serie}-{showDetail.numero}</p>
                                    </div>
                                    <p style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>Fecha: {formatDate(showDetail.fecha)}</p>
                                </div>
                            </div>

                            {/* Client */}
                            <div style={{ background: '#f8f8f8', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
                                <p style={{ fontSize: '11px', color: '#888', fontWeight: '600', textTransform: 'uppercase', margin: '0 0 8px 0' }}>Datos del Cliente</p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>Nombre / Razón Social</p>
                                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a1a', margin: '2px 0 0 0' }}>{showDetail.cliente?.nombre}</p>
                                    </div>
                                    <div>
                                        <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>RUC / DNI</p>
                                        <p style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a1a', margin: '2px 0 0 0' }}>{showDetail.cliente?.ruc || '—'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Items table */}
                            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
                                <thead>
                                    <tr style={{ background: '#d6812b' }}>
                                        <th style={{ padding: '10px 12px', textAlign: 'left', color: 'white', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase' }}>Producto</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'center', color: 'white', fontSize: '11px', fontWeight: '600' }}>Cant.</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'right', color: 'white', fontSize: '11px', fontWeight: '600' }}>P. Unit.</th>
                                        <th style={{ padding: '10px 12px', textAlign: 'right', color: 'white', fontSize: '11px', fontWeight: '600' }}>Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {showDetail.items?.map((item, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#333' }}>{item.nombre}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#333', textAlign: 'center' }}>{item.cantidad}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#333', textAlign: 'right' }}>{formatCurrency(item.precioUnitario)}</td>
                                            <td style={{ padding: '10px 12px', fontSize: '13px', color: '#333', textAlign: 'right', fontWeight: '600' }}>{formatCurrency(item.subtotal)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Totals */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <div style={{ width: '250px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '13px' }}>
                                        <span style={{ color: '#666' }}>Subtotal</span>
                                        <span style={{ fontWeight: '500' }}>{formatCurrency(showDetail.subtotal)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '13px', borderBottom: '1px solid #ddd' }}>
                                        <span style={{ color: '#666' }}>IGV (18%)</span>
                                        <span style={{ fontWeight: '500' }}>{formatCurrency(showDetail.igv)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', fontSize: '18px' }}>
                                        <span style={{ fontWeight: '700', color: '#d6812b' }}>TOTAL</span>
                                        <span style={{ fontWeight: '800', color: '#d6812b' }}>{formatCurrency(showDetail.total)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div style={{ marginTop: '32px', paddingTop: '16px', borderTop: '1px solid #eee', textAlign: 'center' }}>
                                <p style={{ fontSize: '10px', color: '#aaa', margin: 0 }}>Documento generado electrónicamente por MaderaGest • Sistema de Ventas</p>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
