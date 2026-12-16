// Casos S: el store de Redux. Los reductores de los filtros y el store completo con la caché de
// RTK Query, que consulta la API REST simulada por MSW. Ver pruebas/matriz-de-casos.md.
import { bibliotecaApi } from '../src/api/biblioteca.js';
import { esperarServidor } from '../src/api/servidor.js';
import catalogo, { alternarSoloDisponibles, cambiarOrden, seleccionarCatalogo } from '../src/store/catalogoSlice.js';
import { crearStore } from '../src/store/store.js';
import usuarios, { buscar, cambiarFiltro, limpiarFiltros, seleccionarFiltrosUsuarios } from '../src/store/usuariosSlice.js';
import { registrarPeticiones } from './servidor.js';

describe('Slices de filtros', () => {
    test('S1 el catálogo parte ordenado por título y mostrando todos los libros', () => {
        expect(catalogo(undefined, { type: '@@INIT' })).toEqual({ orden: 'titulo', soloDisponibles: false });
    });

    test('S2 cambiarOrden acepta solo órdenes conocidos y alternarSoloDisponibles cambia la opción', () => {
        let estado = catalogo(undefined, cambiarOrden('autor'));
        expect(estado.orden).toBe('autor');
        estado = catalogo(estado, cambiarOrden('precio'));
        expect(estado.orden).toBe('autor');
        estado = catalogo(estado, alternarSoloDisponibles());
        expect(estado.soloDisponibles).toBe(true);
        expect(catalogo(estado, alternarSoloDisponibles()).soloDisponibles).toBe(false);
    });

    test('S3 los filtros de usuarios: buscar, cambiar a un filtro conocido y limpiar todo', () => {
        let estado = usuarios(undefined, buscar('cami'));
        estado = usuarios(estado, cambiarFiltro('atrasados'));
        expect(estado).toEqual({ busqueda: 'cami', filtro: 'atrasados' });
        expect(usuarios(estado, cambiarFiltro('vip')).filtro).toBe('atrasados');
        expect(usuarios(estado, limpiarFiltros())).toEqual({ busqueda: '', filtro: 'todos' });
    });
});

describe('Store de la aplicación', () => {
    test('S4 reúne los filtros y la caché de la API REST, y acepta un estado inicial', () => {
        const store = crearStore({ catalogo: { orden: 'autor', soloDisponibles: true } });
        expect(seleccionarCatalogo(store.getState())).toEqual({ orden: 'autor', soloDisponibles: true });
        expect(seleccionarFiltrosUsuarios(store.getState())).toEqual({ busqueda: '', filtro: 'todos' });
        expect(store.getState()).toHaveProperty('bibliotecaApi');
    });

    test('S5 RTK Query guarda la respuesta: pedir lo mismo otra vez no repite la petición', async () => {
        const peticiones = registrarPeticiones();
        const store = crearStore();
        const primera = await store.dispatch(bibliotecaApi.endpoints.librosDelGenero.initiate('poesia'));
        expect(primera.data.libros).toHaveLength(4);
        const segunda = await store.dispatch(bibliotecaApi.endpoints.librosDelGenero.initiate('poesia'));
        expect(segunda.data).toBe(primera.data);
        expect(peticiones).toEqual(['GET /api/libros?genero=poesia&limite=10']);
    });

    test('S6 si el servidor simulado no pudo iniciar, la consulta termina como falla de red', async () => {
        esperarServidor(Promise.reject(new Error('sin Service Worker')));
        const store = crearStore();
        const resultado = await store.dispatch(bibliotecaApi.endpoints.generos.initiate());
        expect(resultado.error).toEqual({ status: 'FETCH_ERROR', error: 'No se pudo iniciar el servidor simulado.' });
    });
});
