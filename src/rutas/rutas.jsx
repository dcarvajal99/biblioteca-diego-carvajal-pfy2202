// Árbol de rutas del sitio, como datos: un arreglo de objetos que React Router recibe en
// createBrowserRouter (main.jsx) o createMemoryRouter (pruebas). Al ser datos exportados, las
// pruebas comprueban qué ruta atiende cada dirección con matchRoutes. Cada página se carga bajo
// demanda con lazy(): su código se descarga la primera vez que se visita.
import { lazy } from 'react';
import Plantilla from '../componentes/Plantilla.jsx';

const Catalogo = lazy(() => import('../paginas/Catalogo.jsx'));
const Libro = lazy(() => import('../paginas/Libro.jsx'));
const Usuarios = lazy(() => import('../paginas/Usuarios.jsx'));
const Usuario = lazy(() => import('../paginas/Usuario.jsx'));
const NoEncontrada = lazy(() => import('../paginas/NoEncontrada.jsx'));

export const rutas = [
    {
        // Ruta de diseño: no agrega nada a la URL, solo envuelve a sus hijas con la Plantilla.
        element: <Plantilla />,
        children: [
            // Catálogo por género: el género elegido va en la URL (?genero=fantasia).
            { index: true, element: <Catalogo /> },
            // Rutas dinámicas: :id toma el identificador desde la URL.
            { path: 'libros/:id', element: <Libro /> },
            { path: 'usuarios', element: <Usuarios /> },
            { path: 'usuarios/:id', element: <Usuario /> },
            // Cualquier otra dirección. React Router prefiere siempre la ruta más específica.
            { path: '*', element: <NoEncontrada /> },
        ],
    },
];
