// Store de Redux de la aplicación: los dos slices de filtros y la caché de la API REST
// (RTK Query). Se crea con una función para que cada prueba parta con un store nuevo.
import { configureStore } from '@reduxjs/toolkit';
import { bibliotecaApi } from '../api/biblioteca.js';
import catalogo from './catalogoSlice.js';
import usuarios from './usuariosSlice.js';

export function crearStore(estadoInicial) {
    return configureStore({
        reducer: { catalogo, usuarios, [bibliotecaApi.reducerPath]: bibliotecaApi.reducer },
        middleware: (porDefecto) => porDefecto().concat(bibliotecaApi.middleware),
        preloadedState: estadoInicial,
    });
}
