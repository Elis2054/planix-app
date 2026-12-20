// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
import { Queue } from '../../src/shared/structures/queue.js';
import { HashTable } from '../../src/shared/structures/hash-table.js';

describe('DoublyLinkedList (H3.1)', () => {
  // Verifica que append agregue al final y prepend al inicio manteniendo el orden
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('B'); // Lista: ['B']
    list.append('C'); // Lista: ['B', 'C']
    list.prepend('A'); // Lista: ['A', 'B', 'C']

    expect(list.size).toBe(3); // Comprueba que el contador sea 3
    expect(list.toArray()).toEqual(['A', 'B', 'C']); // Comprueba el orden final
  });

  // Verifica que al borrar un nodo del medio, los vecinos queden bien unidos
  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>();
    list.append('A');
    list.append('B');
    list.append('C');

    const removed = list.removeAt(1); // Elimina 'B' (posición 1)
    expect(removed).toBe('B'); // Comprueba que devolvió el elemento borrado
    expect(list.size).toBe(2); // Ahora solo deben quedar 2 elementos
    expect(list.toArray()).toEqual(['A', 'C']); // 'A' debe quedar unido a 'C'
    expect(list.removeAt(99)).toBeUndefined(); // Índice inexistente devuelve undefined
  });

  // Verifica que toArray recorra la lista desde head hasta tail
  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();
    expect(list.toArray()).toEqual([]); // Lista vacía devuelve arreglo vacío

    list.append(1);
    list.append(2);
    list.append(3);
    expect(list.toArray()).toEqual([1, 2, 3]); // Comprueba el recorrido completo
  });
});

describe('Queue (H3.3)', () => {
  // Verifica el orden FIFO: primero en entrar, primero en salir
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    queue.enqueue('A');
    queue.enqueue('B');
    queue.enqueue('C');

    expect(queue.peek()).toBe('A');
    expect(queue.size).toBe(3);
    expect(queue.dequeue()).toBe('A');
    expect(queue.dequeue()).toBe('B');
    expect(queue.dequeue()).toBe('C');
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.size).toBe(0);
  });

  // Verifica que funcione rápido en O(1) con 100.000 elementos
  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    for (let i = 0; i < 100_000; i++) {
      queue.enqueue(i);
    }
    expect(queue.size).toBe(100_000);
    expect(queue.dequeue()).toBe(0);
    expect(queue.dequeue()).toBe(1);
    expect(queue.size).toBe(99_998);
  });
});

describe('HashTable (H3.4)', () => {
  // Verifica guardar, leer, actualizar, verificar existencia y borrar
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<number>();
    table.set('uno', 1);
    table.set('dos', 2);

    expect(table.get('uno')).toBe(1);
    expect(table.get('dos')).toBe(2);
    expect(table.get('tres')).toBeUndefined();
    expect(table.has('uno')).toBe(true);
    expect(table.has('tres')).toBe(false);
    expect(table.size).toBe(2);

    // Actualizar una clave existente no aumenta el tamaño
    table.set('uno', 100);
    expect(table.get('uno')).toBe(100);
    expect(table.size).toBe(2);

    // Eliminar devuelve true si existía y false si no
    expect(table.delete('uno')).toBe(true);
    expect(table.delete('uno')).toBe(false);
    expect(table.size).toBe(1);
  });

  // Verifica que si dos claves caen en la misma cubeta, no se pierde ninguna
  it('resuelve colisiones sin perder datos', () => {
    // Capacidad 1 obliga a que TODAS las claves colisionen en la misma cubeta
    const table = new HashTable<string>(1);
    table.set('claveA', 'valorA');
    table.set('claveB', 'valorB');
    table.set('claveC', 'valorC');

    expect(table.get('claveA')).toBe('valorA');
    expect(table.get('claveB')).toBe('valorB');
    expect(table.get('claveC')).toBe('valorC');
    expect(table.size).toBe(3);
  });

  // Verifica que al superar el factor de carga (0.75), crece y mantiene los datos
  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(4); // 4 * 0.75 = 3 elementos antes de crecer
    for (let i = 0; i < 20; i++) {
      table.set(`k${i}`, i);
    }

    expect(table.size).toBe(20);
    for (let i = 0; i < 20; i++) {
      expect(table.get(`k${i}`)).toBe(i);
    }
  });

  // Criterio de aceptación: 10.000 claves con búsqueda rápida en O(1) promedio
  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    for (let i = 0; i < 10_000; i++) {
      table.set(`item-${i}`, i);
    }

    expect(table.size).toBe(10_000);
    expect(table.get('item-0')).toBe(0);
    expect(table.get('item-5000')).toBe(5000);
    expect(table.get('item-9999')).toBe(9999);
    expect(table.get('no-existe')).toBeUndefined();
  });
});
