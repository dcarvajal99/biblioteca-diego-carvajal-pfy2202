// Estado del listado de usuarios en Redux: el texto de búsqueda y el filtro por préstamos.
// Se conserva al ir a la ficha de un usuario y volver.
import { createSlice } from '@reduxjs/toolkit';
import { FILTROS_USUARIOS } from '../utilidades/biblioteca.js';

const inicial = { busqueda: '', filtro: 'todos' };

const usuariosSlice = createSlice({
    name: 'usuarios',
    initialState: inicial,
    reducers: {
        buscar(estado, { payload }) {
            estado.busqueda = payload;
        },
        cambiarFiltro(estado, { payload }) {
            if (FILTROS_USUARIOS.some((filtro) => filtro.id === payload)) estado.filtro = payload;
        },
        limpiarFiltros() {
            return inicial;
        },
    },
});

export const { buscar, cambiarFiltro, limpiarFiltros } = usuariosSlice.actions;
export const seleccionarFiltrosUsuarios = (estado) => estado.usuarios;
export default usuariosSlice.reducer;
