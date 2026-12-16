// Plantilla común a todas las páginas: cabecera, contenido y pie. <Outlet /> es el hueco donde
// React Router dibuja la página de la ruta actual. Las páginas se cargan bajo demanda (lazy): en
// la primera carga, Suspense muestra un aviso mientras llega su código.
import { Suspense, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router';
import Cabecera from './Cabecera.jsx';
import CargandoPagina from './CargandoPagina.jsx';
import { CONTENEDOR } from '../utilidades/estilos.js';

function Plantilla() {
    const { pathname } = useLocation();
    const contenido = useRef(null);
    const rutaAnterior = useRef(pathname);

    // Al cambiar de página: volver arriba y llevar el foco al contenido, para que el teclado
    // y el lector de pantalla partan desde la página nueva.
    useEffect(() => {
        if (rutaAnterior.current === pathname) return;
        rutaAnterior.current = pathname;
        window.scrollTo(0, 0);
        contenido.current?.focus({ preventScroll: true });
    }, [pathname]);

    return (
        <>
            <a
                className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-40 focus:rounded-md focus:bg-tinta focus:px-3 focus:py-2 focus:text-blanco"
                href="#contenido"
            >
                Saltar al contenido
            </a>
            <Cabecera />
            <Suspense
                fallback={
                    <main id="contenido" className={CONTENEDOR + ' min-h-[60vh] pt-7 pb-10'}>
                        <CargandoPagina />
                    </main>
                }
            >
                <main id="contenido" className={CONTENEDOR + ' min-h-[60vh] pt-7 pb-10'} ref={contenido} tabIndex={-1}>
                    <Outlet />
                </main>
                <footer className={CONTENEDOR + ' pb-8'}>
                    <p className="text-[0.8125rem] text-suave">
                        Lecturas para Todos es una biblioteca ficticia, creada para la Evaluación Final Transversal de
                        Desarrollo Frontend II (PFY2202) de Duoc UC. Datos de ejemplo al 16 de diciembre de 2026.
                    </p>
                </footer>
            </Suspense>
        </>
    );
}

export default Plantilla;
