// Casos K: el sitio completo y sus piezas comunes: navegación por el menú, foco y título al
// cambiar de página, página no encontrada y los componentes de carga y error.
// Ver pruebas/matriz-de-casos.md.
import { act, render, screen, within } from '@testing-library/react';
import CargandoPagina from '../src/componentes/CargandoPagina.jsx';
import MensajeError from '../src/componentes/MensajeError.jsx';
import { crearError } from '../src/api/errores.js';
import { dibujarSitio } from './sitio.jsx';

describe('El sitio completo', () => {
    test('K1 el menú navega sin recargar, mueve el foco al contenido y cambia el título', async () => {
        const { usuario, enrutador } = dibujarSitio('/');
        await screen.findByText(/Mostrando 10 de 12/);
        expect(document.title).toBe('Catálogo | Lecturas para Todos');
        const menu = screen.getByRole('navigation', { name: 'Menú principal' });
        await usuario.click(within(menu).getByRole('link', { name: 'Usuarios' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Usuarios' })).toBeInTheDocument();
        expect(enrutador.state.location.pathname).toBe('/usuarios');
        expect(screen.getByRole('main')).toHaveFocus();
        expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
        expect(within(menu).getByRole('link', { name: 'Usuarios' })).toHaveAttribute('aria-current', 'page');
        expect(document.title).toBe('Usuarios | Lecturas para Todos');
    });

    test('K2 «Catálogo» queda marcado también en la ficha de un libro, y el logo vuelve al inicio', async () => {
        const { usuario } = dibujarSitio('/libros/el-principito');
        expect(await screen.findByRole('heading', { level: 1, name: 'El principito' })).toBeInTheDocument();
        const menu = screen.getByRole('navigation', { name: 'Menú principal' });
        expect(within(menu).getByRole('link', { name: 'Catálogo' })).toHaveClass('text-acento');
        await usuario.click(screen.getByRole('link', { name: 'Lecturas para Todos' }));
        expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument();
    });

    test('K3 desde una dirección que no existe se puede volver a la página anterior', async () => {
        const { usuario } = dibujarSitio(['/usuarios', '/prestamos/nuevos']);
        expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
        expect(screen.getByText('/prestamos/nuevos')).toBeInTheDocument();
        await usuario.click(screen.getByRole('button', { name: 'Volver a la página anterior' }));
        expect(await screen.findByRole('heading', { level: 1, name: 'Usuarios' })).toBeInTheDocument();
    });

    test('K4 si se llega directo a una dirección inexistente, solo se ofrece ir al catálogo', async () => {
        const { usuario } = dibujarSitio('/prestamos');
        expect(await screen.findByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Volver a la página anterior' })).not.toBeInTheDocument();
        await usuario.click(screen.getByRole('link', { name: 'Ir al catálogo' }));
        expect(await screen.findByText(/Mostrando 10 de 12/)).toBeInTheDocument();
    });
});

describe('Componentes de carga y error', () => {
    test('K5 si la página tarda, el aviso de carga ofrece recargar (temporizadores simulados)', () => {
        jest.useFakeTimers();
        render(<CargandoPagina />);
        expect(screen.queryByRole('button', { name: 'Recargar la página' })).not.toBeInTheDocument();
        act(() => jest.advanceTimersByTime(6000));
        expect(screen.getByRole('button', { name: 'Recargar la página' })).toBeInTheDocument();
        jest.useRealTimers();
    });

    test.each([
        ['red', 'Sin conexión con el servidor', true],
        ['tiempo', 'El servidor tarda demasiado', true],
        ['respuesta', 'No pudimos leer la respuesta', true],
        ['consulta', 'La consulta no se pudo completar', true],
        ['no-encontrado', 'No encontramos lo que buscas', false],
        ['otro', 'No pudimos leer la respuesta', true],
    ])('K6 un error de tipo «%s» se explica como «%s»', (tipo, titulo, reintento) => {
        render(<MensajeError error={crearError(tipo, 'Detalle.')} onReintentar={() => {}} respaldo />);
        expect(screen.getByRole('alert')).toHaveTextContent(titulo);
        expect(screen.getByText(/últimos datos/)).toBeInTheDocument();
        expect(Boolean(screen.queryByRole('button', { name: 'Reintentar' }))).toBe(reintento);
    });
});
