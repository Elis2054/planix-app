// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';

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
  it.todo('dequeue devuelve en el mismo orden en que entraron (FIFO)');
  it.todo('dequeue es O(1) con 100.000 elementos');
});

describe('HashTable (H3.4)', () => {
  it.todo('set y get guardan y recuperan por clave');
  it.todo('resuelve colisiones sin perder datos');
  it.todo('crece (rehash) al superar el factor de carga');
  it.todo('busca en tiempo constante promedio con 10.000 claves');
});
