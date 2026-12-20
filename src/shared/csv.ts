// Historia H5.3 · Importar y exportar CSV para carga masiva y reportes.

export type CardCsvRow = {
    title: string;
    description: string;
    completed: boolean;
};

export type CsvImportError = {
    line: number;
    message: string;
};

export type CsvImportResult = {
    rows: CardCsvRow[];
    errors: CsvImportError[];
};

// Convierte una lista de tarjetas a texto en formato CSV (con encabezados)
export function exportCardsToCsv(cards: CardCsvRow[]): string {
    const header = 'title,description,completed';
    const lines = cards.map((card) => {
        const safeTitle = escapeCsvField(card.title);
        const safeDescription = escapeCsvField(card.description);
        return `${safeTitle},${safeDescription},${card.completed ? 'true' : 'false'}`;
    });
    return [header, ...lines].join('\n');
}

// Escapa comas, comillas o saltos de línea para que el CSV sea válido
function escapeCsvField(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        return `"${value.replaceAll('"', '""')}"`;
    }
    return value;
}

// Importa texto CSV y reporta los errores línea por línea sin detener el proceso
export function importCardsFromCsv(csvText: string): CsvImportResult {
    const rawLines = csvText.split(/\r?\n/);
    const rows: CardCsvRow[] = [];
    const errors: CsvImportError[] = [];

    for (let i = 0; i < rawLines.length; i++) {
        const lineNumber = i + 1;
        const line = rawLines[i].trim();

        // Ignora líneas vacías y la fila de encabezado (línea 1)
        if (!line) continue;
        if (i === 0 && line.toLowerCase() === 'title,description,completed') continue;

        const parts = line.split(',');
        if (parts.length < 3) {
            errors.push({
                line: lineNumber,
                message: 'Se esperaban 3 columnas: title, description, completed',
            });
            continue;
        }

        const title = parts[0].trim();
        const description = parts[1].trim();
        const completedRaw = parts[2].trim().toLowerCase();

        if (!title) {
            errors.push({ line: lineNumber, message: 'El título no puede estar vacío' });
            continue;
        }

        if (completedRaw !== 'true' && completedRaw !== 'false') {
            errors.push({
                line: lineNumber,
                message: `Valor inválido en completed ("${parts[2].trim()}"). Usa true o false`,
            });
            continue;
        }

        rows.push({
            title,
            description,
            completed: completedRaw === 'true',
        });
    }

    return { rows, errors };
}
