// Historia H5.2 · Log de operaciones con descriptores de archivo (Unidad 3).
// Implementa un log "append-only" donde cada operación deja una línea JSON.
import { mkdir, open } from 'node:fs/promises';
import { dirname } from 'node:path';

export type OperationLog = {
  write(entry: { action: string; entity: string; id?: number }): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(path: string): Promise<OperationLog> {
  // Asegura que la carpeta destino (ej. data/) exista antes de abrir el archivo
  await mkdir(dirname(path), { recursive: true });

  // 1. Abre el archivo UNA sola vez en modo 'a' (append: solo agrega al final)
  const handle = await open(path, 'a');
  console.log(`Log de operaciones abierto en ${path} (fd: ${handle.fd})`);

  return {
    // 2. Escribe cada operación como una línea JSON con fecha/hora
    async write(entry: { action: string; entity: string; id?: number }): Promise<void> {
      const record = {
        timestamp: new Date().toISOString(),
        ...entry,
      };
      await handle.write(`${JSON.stringify(record)}\n`);
    },

    // 3. Cierra el descriptor para devolver el recurso al sistema operativo
    async close(): Promise<void> {
      await handle.close();
    },
  };
}
