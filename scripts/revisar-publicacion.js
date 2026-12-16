// Revisa la versión publicada después de `npm run build`: la instrumentación de cobertura de las
// pruebas E2E (istanbul, solo en la compilación para Cypress) no debe llegar a dist/.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CARPETA = 'dist/assets';
const PROHIBIDOS = ['__coverage__', 'cov_'];

const archivos = readdirSync(CARPETA).filter((archivo) => archivo.endsWith('.js'));
const problemas = archivos.filter((archivo) => {
    const contenido = readFileSync(join(CARPETA, archivo), 'utf8');
    return contenido.includes(PROHIBIDOS[0]);
});

if (problemas.length) {
    console.error('La versión publicada incluye instrumentación de cobertura en: ' + problemas.join(', '));
    process.exit(1);
}
console.log(`Versión publicada revisada: ${archivos.length} archivos JavaScript sin instrumentación de cobertura.`);
