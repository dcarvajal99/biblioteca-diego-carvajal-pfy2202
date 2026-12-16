// Estado del catálogo en Redux: cómo ordenar los libros y si mostrar solo los que tienen copias
// disponibles. El género elegido vive en la URL (?genero=), para que se pueda compartir el enlace
// y el botón Atrás lo recupere.
import { createSlice } from '@reduxjs/toolkit';
import { ORDENES } from '../utilidades/biblioteca.js';

const inicial = { orden: 'titulo', soloDisponibles: false };

const catalogoSlice = createSlice({
    name: 'catalogo',
    initialState: inicial,
    reducers: {
        cambiarOrden(estado, { payload }) {
            if (ORDENES.some((orden) => orden.id === payload)) estado.orden = payload;
        },
        alternarSoloDisponibles(estado) {
            estado.soloDisponibles = !estado.soloDisponibles;
        },
    },
});

export const { cambiarOrden, alternarSoloDisponibles } = catalogoSlice.actions;
export const seleccionarCatalogo = (estado) => estado.catalogo;
export default catalogoSlice.reducer;
