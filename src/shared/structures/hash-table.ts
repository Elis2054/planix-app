// Historia H3.4 · Tabla hash con manejo de colisiones por encadenamiento.
// NO usa Map ni objetos como diccionario: solo un arreglo de cubetas (buckets).

type Entry<V> = [key: string, value: V];

export class HashTable<V> {
  private buckets: Entry<V>[][]; // Arreglo de cubetas; cada cubeta guarda pares [clave, valor]
  private count = 0; // Cantidad total de claves guardadas
  private readonly loadFactorLimit = 0.75; // Límite para hacer rehash

  constructor(initialCapacity = 64) {
    this.buckets = Array.from({ length: initialCapacity }, () => []);
  }

  // Convierte una clave de texto en un índice entre 0 y buckets.length - 1
  private hash(key: string): number {
    let hashValue = 5381; // Valor inicial clásico (algoritmo djb2)
    for (let i = 0; i < key.length; i++) {
      hashValue = (hashValue * 33) ^ key.charCodeAt(i);
    }
    // >>> 0 asegura que el número sea positivo antes del módulo
    return (hashValue >>> 0) % this.buckets.length;
  }

  // Duplica la capacidad del arreglo y reubica todos los pares existentes
  private rehash(): void {
    const oldBuckets = this.buckets;
    this.buckets = Array.from({ length: oldBuckets.length * 2 }, () => []);
    this.count = 0;

    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  // Guarda o actualiza el valor asociado a una clave. O(1) promedio.
  set(key: string, value: V): void {
    // Si superamos el factor de carga (0.75), duplicamos y reubicamos
    if ((this.count + 1) / this.buckets.length > this.loadFactorLimit) {
      this.rehash();
    }

    const index = this.hash(key);
    const bucket = this.buckets[index];

    // Si la clave ya existe en la cubeta, solo actualizamos su valor
    for (const entry of bucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }

    // Si es nueva, la agregamos al final de la cubeta (encadenamiento)
    bucket.push([key, value]);
    this.count++;
  }

  // Devuelve el valor de una clave, o undefined si no existe. O(1) promedio.
  get(key: string): V | undefined {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (const [entryKey, entryValue] of bucket) {
      if (entryKey === key) {
        return entryValue;
      }
    }

    return undefined;
  }

  // Comprueba si una clave existe en la tabla. O(1) promedio.
  has(key: string): boolean {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (const [entryKey] of bucket) {
      if (entryKey === key) {
        return true;
      }
    }

    return false;
  }

  // Elimina una clave si existe y devuelve true; si no, false. O(1) promedio.
  delete(key: string): boolean {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.count--;
        return true;
      }
    }

    return false;
  }

  // Devuelve la cantidad de elementos guardados. O(1).
  get size(): number {
    return this.count;
  }
}
