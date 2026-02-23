export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function generateNumero(prefix, items) {
    const count = items.length + 1;
    return `${prefix}-${String(count).padStart(6, '0')}`;
}

export function formatCurrency(amount) {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
    }).format(amount);
}

export function formatDate(dateString) {
    return new Intl.DateTimeFormat('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date(dateString));
}

export function formatDateTime(dateString) {
    return new Intl.DateTimeFormat('es-PE', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(dateString));
}

export function calcularIGV(subtotal) {
    return subtotal * 0.18;
}

export function calcularTotal(subtotal) {
    return subtotal + calcularIGV(subtotal);
}

export function getEstadoBadgeClass(estado) {
    const map = {
        pendiente: 'badge-warning',
        aprobada: 'badge-success',
        rechazada: 'badge-danger',
        completada: 'badge-success',
        anulada: 'badge-danger',
        emitida: 'badge-info',
        activo: 'badge-success',
        inactivo: 'badge-neutral',
    };
    return map[estado] || 'badge-neutral';
}

export function saveToStorage(key, data) {
    try {
        localStorage.setItem(`maderera_${key}`, JSON.stringify(data));
    } catch (e) {
        console.error('Error saving to localStorage:', e);
    }
}

export function loadFromStorage(key, defaultValue = []) {
    try {
        const data = localStorage.getItem(`maderera_${key}`);
        return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
        console.error('Error loading from localStorage:', e);
        return defaultValue;
    }
}
