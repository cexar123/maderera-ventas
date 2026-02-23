import { generateId } from '../utils/helpers';

export const tiposMadera = [
    'Tablón', 'Listón', 'Viga', 'Tabla', 'Tirante', 'Machihembrado', 'Parquet', 'Triplay', 'MDF', 'Otro'
];

export const especiesMadera = [
    'Pino Radiata', 'Cedro', 'Roble', 'Caoba', 'Tornillo', 'Eucalipto', 'Mohena', 'Ishpingo', 'Shihuahuaco', 'Capirona', 'Otro'
];

export const unidadesMedida = [
    'Pie tabla', 'Metro cúbico (m³)', 'Unidad', 'Metro lineal', 'Plancha'
];

export const metodosPago = [
    'Efectivo', 'Transferencia bancaria', 'Yape/Plin', 'Tarjeta de crédito', 'Tarjeta de débito', 'Cheque', 'Crédito (30 días)'
];

export const productosIniciales = [
    {
        id: generateId(),
        nombre: 'Tablón de Pino 2x4',
        tipo: 'Tablón',
        especie: 'Pino Radiata',
        dimensiones: '2" x 4" x 10\'',
        unidad: 'Pie tabla',
        precioUnitario: 5.50,
        stock: 500,
        descripcion: 'Tablón de pino radiata seco, ideal para construcción y carpintería general.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Viga de Cedro 4x4',
        tipo: 'Viga',
        especie: 'Cedro',
        dimensiones: '4" x 4" x 12\'',
        unidad: 'Pie tabla',
        precioUnitario: 12.80,
        stock: 120,
        descripcion: 'Viga de cedro para estructuras, alta resistencia y durabilidad.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Tabla de Tornillo 1x8',
        tipo: 'Tabla',
        especie: 'Tornillo',
        dimensiones: '1" x 8" x 8\'',
        unidad: 'Pie tabla',
        precioUnitario: 4.20,
        stock: 300,
        descripcion: 'Tabla de tornillo para acabados interiores y mueblería.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Machihembrado Caoba',
        tipo: 'Machihembrado',
        especie: 'Caoba',
        dimensiones: '3/4" x 4" x 8\'',
        unidad: 'Metro lineal',
        precioUnitario: 18.50,
        stock: 200,
        descripcion: 'Machihembrado de caoba para pisos y revestimientos de alta calidad.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Triplay Lupuna 4mm',
        tipo: 'Triplay',
        especie: 'Otro',
        dimensiones: '4mm x 1.22m x 2.44m',
        unidad: 'Plancha',
        precioUnitario: 35.00,
        stock: 80,
        descripcion: 'Triplay de lupuna para interiores, cielos rasos y divisiones.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Listón de Eucalipto 2x2',
        tipo: 'Listón',
        especie: 'Eucalipto',
        dimensiones: '2" x 2" x 10\'',
        unidad: 'Unidad',
        precioUnitario: 8.00,
        stock: 450,
        descripcion: 'Listón de eucalipto para marcos, bastidores y estructuras ligeras.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'Parquet Shihuahuaco',
        tipo: 'Parquet',
        especie: 'Shihuahuaco',
        dimensiones: '10cm x 60cm x 15mm',
        unidad: 'Metro cúbico (m³)',
        precioUnitario: 85.00,
        stock: 45,
        descripcion: 'Parquet de shihuahuaco, madera extremadamente dura para pisos de alto tráfico.',
        activo: true,
    },
    {
        id: generateId(),
        nombre: 'MDF 15mm',
        tipo: 'MDF',
        especie: 'Otro',
        dimensiones: '15mm x 1.83m x 2.44m',
        unidad: 'Plancha',
        precioUnitario: 65.00,
        stock: 60,
        descripcion: 'Tablero MDF de densidad media para mueblería y carpintería de acabado.',
        activo: true,
    },
];
