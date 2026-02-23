import { createContext, useContext, useReducer, useEffect } from 'react';
import { productosIniciales } from '../data/initialData';
import { generateId, saveToStorage, loadFromStorage } from '../utils/helpers';

const AppContext = createContext();

const initialState = {
    productos: loadFromStorage('productos', productosIniciales),
    cotizaciones: loadFromStorage('cotizaciones', []),
    ventas: loadFromStorage('ventas', []),
    facturas: loadFromStorage('facturas', []),
};

function appReducer(state, action) {
    switch (action.type) {
        // PRODUCTOS
        case 'ADD_PRODUCT': {
            const producto = { ...action.payload, id: generateId() };
            return { ...state, productos: [...state.productos, producto] };
        }
        case 'UPDATE_PRODUCT': {
            const productos = state.productos.map(p =>
                p.id === action.payload.id ? { ...p, ...action.payload } : p
            );
            return { ...state, productos };
        }
        case 'DELETE_PRODUCT': {
            const productos = state.productos.filter(p => p.id !== action.payload);
            return { ...state, productos };
        }

        // COTIZACIONES
        case 'ADD_COTIZACION': {
            const cotizacion = {
                ...action.payload,
                id: generateId(),
                fecha: new Date().toISOString(),
                estado: 'pendiente',
            };
            return { ...state, cotizaciones: [...state.cotizaciones, cotizacion] };
        }
        case 'UPDATE_COTIZACION': {
            const cotizaciones = state.cotizaciones.map(c =>
                c.id === action.payload.id ? { ...c, ...action.payload } : c
            );
            return { ...state, cotizaciones };
        }
        case 'APROBAR_COTIZACION': {
            const cotizaciones = state.cotizaciones.map(c =>
                c.id === action.payload ? { ...c, estado: 'aprobada' } : c
            );
            return { ...state, cotizaciones };
        }
        case 'RECHAZAR_COTIZACION': {
            const cotizaciones = state.cotizaciones.map(c =>
                c.id === action.payload ? { ...c, estado: 'rechazada' } : c
            );
            return { ...state, cotizaciones };
        }

        // VENTAS
        case 'ADD_VENTA': {
            const venta = {
                ...action.payload,
                id: generateId(),
                fecha: new Date().toISOString(),
                estado: 'completada',
            };
            // Descontar stock
            const productosActualizados = state.productos.map(p => {
                const itemVenta = venta.items.find(i => i.productoId === p.id);
                if (itemVenta) {
                    return { ...p, stock: Math.max(0, p.stock - itemVenta.cantidad) };
                }
                return p;
            });
            // Si viene de cotización, marcarla
            let cotizacionesActualizadas = state.cotizaciones;
            if (venta.cotizacionId) {
                cotizacionesActualizadas = state.cotizaciones.map(c =>
                    c.id === venta.cotizacionId ? { ...c, estado: 'aprobada' } : c
                );
            }
            return {
                ...state,
                ventas: [...state.ventas, venta],
                productos: productosActualizados,
                cotizaciones: cotizacionesActualizadas,
            };
        }
        case 'ANULAR_VENTA': {
            const venta = state.ventas.find(v => v.id === action.payload);
            if (!venta) return state;
            const ventas = state.ventas.map(v =>
                v.id === action.payload ? { ...v, estado: 'anulada' } : v
            );
            // Devolver stock
            const prodRestored = state.productos.map(p => {
                const item = venta.items.find(i => i.productoId === p.id);
                if (item) return { ...p, stock: p.stock + item.cantidad };
                return p;
            });
            return { ...state, ventas, productos: prodRestored };
        }

        // FACTURAS
        case 'ADD_FACTURA': {
            const factura = {
                ...action.payload,
                id: generateId(),
                fecha: new Date().toISOString(),
                estado: 'emitida',
            };
            return { ...state, facturas: [...state.facturas, factura] };
        }
        case 'ANULAR_FACTURA': {
            const facturas = state.facturas.map(f =>
                f.id === action.payload ? { ...f, estado: 'anulada' } : f
            );
            return { ...state, facturas };
        }

        default:
            return state;
    }
}

export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    useEffect(() => {
        saveToStorage('productos', state.productos);
    }, [state.productos]);

    useEffect(() => {
        saveToStorage('cotizaciones', state.cotizaciones);
    }, [state.cotizaciones]);

    useEffect(() => {
        saveToStorage('ventas', state.ventas);
    }, [state.ventas]);

    useEffect(() => {
        saveToStorage('facturas', state.facturas);
    }, [state.facturas]);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
