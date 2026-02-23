import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';
import { formatCurrency, getEstadoBadgeClass } from '../utils/helpers';
import { tiposMadera, especiesMadera, unidadesMedida } from '../data/initialData';
import { Plus, Search, Edit, Trash2, TreePine, Filter } from 'lucide-react';

const emptyProduct = {
    nombre: '', tipo: 'Tablón', especie: 'Pino Radiata',
    dimensiones: '', unidad: 'Pie tabla', precioUnitario: '',
    stock: '', descripcion: '', activo: true,
};

export default function Products() {
    const { state, dispatch } = useApp();
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyProduct);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTipo, setFilterTipo] = useState('');
    const [filterEspecie, setFilterEspecie] = useState('');

    const productos = state.productos.filter(p => {
        const matchSearch = p.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.descripcion.toLowerCase().includes(searchQuery.toLowerCase());
        const matchTipo = !filterTipo || p.tipo === filterTipo;
        const matchEspecie = !filterEspecie || p.especie === filterEspecie;
        return matchSearch && matchTipo && matchEspecie;
    });

    function openCreate() {
        setEditing(null);
        setForm(emptyProduct);
        setShowModal(true);
    }

    function openEdit(p) {
        setEditing(p);
        setForm({ ...p });
        setShowModal(true);
    }

    function handleSubmit(e) {
        e.preventDefault();
        const data = {
            ...form,
            precioUnitario: parseFloat(form.precioUnitario) || 0,
            stock: parseInt(form.stock) || 0,
        };
        if (editing) {
            dispatch({ type: 'UPDATE_PRODUCT', payload: { ...data, id: editing.id } });
        } else {
            dispatch({ type: 'ADD_PRODUCT', payload: data });
        }
        setShowModal(false);
    }

    function handleDelete(id) {
        if (confirm('¿Seguro que deseas eliminar este producto?')) {
            dispatch({ type: 'DELETE_PRODUCT', payload: id });
        }
    }

    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }

    return (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            placeholder="Buscar producto..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <button onClick={openCreate} className="btn btn-primary whitespace-nowrap" id="btn-new-product">
                        <Plus size={16} /> <span className="hidden sm:inline">Nuevo Producto</span><span className="sm:hidden">Nuevo</span>
                    </button>
                </div>
                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                    <select value={filterTipo} onChange={(e) => setFilterTipo(e.target.value)} className="sm:w-auto sm:min-w-[130px]">
                        <option value="">Todos los tipos</option>
                        {tiposMadera.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <select value={filterEspecie} onChange={(e) => setFilterEspecie(e.target.value)} className="sm:w-auto sm:min-w-[140px]">
                        <option value="">Todas las especies</option>
                        {especiesMadera.map(e => <option key={e} value={e}>{e}</option>)}
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="table-container glass-card">
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Tipo</th>
                            <th>Especie</th>
                            <th>Dimensiones</th>
                            <th>Unidad</th>
                            <th>Precio Unit.</th>
                            <th>Stock</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {productos.length === 0 ? (
                            <tr>
                                <td colSpan={9} className="text-center py-10">
                                    <TreePine size={40} className="text-zinc-700 mx-auto mb-3" />
                                    <p className="text-sm text-zinc-500">No se encontraron productos</p>
                                </td>
                            </tr>
                        ) : (
                            productos.map(p => (
                                <tr key={p.id}>
                                    <td>
                                        <div>
                                            <p className="text-white font-medium">{p.nombre}</p>
                                            <p className="text-xs text-zinc-500 truncate max-w-[200px]">{p.descripcion}</p>
                                        </div>
                                    </td>
                                    <td><span className="badge badge-info">{p.tipo}</span></td>
                                    <td className="text-zinc-300">{p.especie}</td>
                                    <td className="text-zinc-400 font-mono text-xs">{p.dimensiones}</td>
                                    <td className="text-zinc-400 text-xs">{p.unidad}</td>
                                    <td className="text-white font-semibold">{formatCurrency(p.precioUnitario)}</td>
                                    <td>
                                        <span className={`font-semibold ${p.stock < 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                            {p.stock}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${getEstadoBadgeClass(p.activo ? 'activo' : 'inactivo')}`}>
                                            {p.activo ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => openEdit(p)} className="btn-icon" title="Editar">
                                                <Edit size={15} />
                                            </button>
                                            <button onClick={() => handleDelete(p.id)} className="btn-icon text-red-400 hover:text-red-300" title="Eliminar">
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Form */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Editar Producto' : 'Nuevo Producto'} maxWidth="650px">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs text-zinc-400 mb-1 block">Nombre del producto</label>
                        <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ej: Tablón de Pino 2x4" required />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Tipo de madera</label>
                            <select name="tipo" value={form.tipo} onChange={handleChange}>
                                {tiposMadera.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Especie</label>
                            <select name="especie" value={form.especie} onChange={handleChange}>
                                {especiesMadera.map(e => <option key={e} value={e}>{e}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Dimensiones</label>
                            <input name="dimensiones" value={form.dimensiones} onChange={handleChange} placeholder='Ej: 2" x 4" x 10&apos;' required />
                        </div>
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Unidad de medida</label>
                            <select name="unidad" value={form.unidad} onChange={handleChange}>
                                {unidadesMedida.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Precio unitario (S/)</label>
                            <input name="precioUnitario" type="number" step="0.01" min="0" value={form.precioUnitario} onChange={handleChange} placeholder="0.00" required />
                        </div>
                        <div>
                            <label className="text-xs text-zinc-400 mb-1 block">Stock disponible</label>
                            <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} placeholder="0" required />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-zinc-400 mb-1 block">Descripción</label>
                        <textarea name="descripcion" value={form.descripcion} onChange={handleChange} rows={2} placeholder="Descripción del producto..." />
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" name="activo" checked={form.activo} onChange={handleChange} className="w-4 h-4 rounded accent-wood-500" />
                        <label className="text-sm text-zinc-300">Producto activo</label>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancelar</button>
                        <button type="submit" className="btn btn-primary">{editing ? 'Guardar Cambios' : 'Crear Producto'}</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
