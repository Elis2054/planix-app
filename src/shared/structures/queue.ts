// Historia H3.3 · Cola (FIFO: el primero en entrar es el primero en salir).
// Hecha con nodos enlazados para que `enqueue` y `dequeue` sean O(1) sin usar `shift()`.

// Nodo que guarda el dato y la referencia al siguiente en la fila
class QueueNode<T> {
  value: T;
  next: QueueNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class Queue<T> {
  private head: QueueNode<T> | null = null; // Frente de la cola (el próximo en salir)
  private tail: QueueNode<T> | null = null; // Final de la cola (el último en llegar)
  private count = 0; // Cantidad de elementos

  // Agrega un elemento al final de la cola. O(1).
  enqueue(value: T): void {
    const node = new QueueNode(value);

    if (!this.tail) {
      // Si la cola está vacía, el nuevo nodo es frente y final
      this.head = node;
      this.tail = node;
    } else {
      // Si ya hay nodos, lo enganchamos después del último (tail)
      this.tail.next = node;
      this.tail = node;
    }

    this.count++;
  }

  // Quita y devuelve el elemento del frente (o undefined si está vacía). O(1).
  dequeue(): T | undefined {
    if (!this.head) return undefined;

    const value = this.head.value;
    this.head = this.head.next;

    // Si la cola quedó vacía, también limpiamos tail
    if (!this.head) {
      this.tail = null;
    }

    this.count--;
    return value;
  }

  // Mira el elemento del frente sin quitarlo. O(1).
  peek(): T | undefined {
    return this.head?.value;
  }

  // Devuelve cuántos elementos hay en la cola. O(1).
  get size(): number {
    return this.count;
  }
}
