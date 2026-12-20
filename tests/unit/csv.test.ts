import { describe, expect, it } from 'vitest';
import { exportCardsToCsv, importCardsFromCsv } from '../../src/shared/csv.js';

describe('CSV (H5.3)', () => {
    it('exporta tarjetas a formato CSV con encabezado', () => {
        const csv = exportCardsToCsv([
            { title: 'Diseñar UI', description: 'Hacer mockup', completed: true },
            { title: 'Probar API', description: 'Usar Postman', completed: false },
        ]);

        expect(csv).toBe(
            [
                'title,description,completed',
                'Diseñar UI,Hacer mockup,true',
                'Probar API,Usar Postman,false',
            ].join('\n'),
        );
    });

    it('importa 1.000 filas y reporta los errores línea por línea', () => {
        const lines = ['title,description,completed'];

        // 1.000 filas válidas (líneas 2 a 1001)
        for (let i = 1; i <= 1000; i++) {
            lines.push(`Tarea ${i},Descripcion ${i},${i % 2 === 0 ? 'true' : 'false'}`);
        }

        // 3 filas con errores intencionales (líneas 1002, 1003 y 1004)
        lines.push('SoloUnaColumna');
        lines.push(',Sin titulo,false');
        lines.push('Tarea mala,Desc,talvez');

        const result = importCardsFromCsv(lines.join('\n'));

        expect(result.rows).toHaveLength(1000);
        expect(result.errors).toHaveLength(3);
        expect(result.errors[0].line).toBe(1002);
        expect(result.errors[1].line).toBe(1003);
        expect(result.errors[2].line).toBe(1004);
    });
});
