// Historia H3.1 · Lista doblemente enlazada.
// Cada nodo conoce a su anterior (`prev`) y a su siguiente (`next`).

// Clase que representa cada "vagón" o nodo de la lista
class DoublyNode<T> {
  value: T; // Dato guardado en el nodo (ej. una tarjeta)
  prev: DoublyNode<T> | null = null; // Puntero al nodo anterior
  next: DoublyNode<T> | null = null; // Puntero al nodo siguiente

  constructor(value: T) {
    this.value = value;
  }
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null = null; // Primer nodo de la lista
  private tail: DoublyNode<T> | null = null; // Último nodo de la lista
  private count = 0; // Cantidad total de nodos

  // Agrega un elemento al final de la lista
  append(value: T): void {
    const node = new DoublyNode(value);

    if (!this.tail) {
      // Si la lista está vacía, el nuevo nodo es cabeza y cola
      this.head = node;
      this.tail = node;
    } else {
      // Si ya hay nodos, lo enganchamos después del último (tail)
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }

    this.count++;
  }

  // Agrega un elemento al inicio de la lista
  prepend(value: T): void {
    const node = new DoublyNode(value);

    if (!this.head) {
      // Si la lista está vacía, el nuevo nodo es cabeza y cola
      this.head = node;
      this.tail = node;
    } else {
      // Si ya hay nodos, lo enganchamos antes del primero (head)
      node.next = this.head;
      this.head.prev = node;
      this.head = node;
    }

    this.count++;
  }

  // Elimina el nodo en la posición `index` y devuelve su valor
  removeAt(index: number): T | undefined {
    // Si la posición no existe, no hacemos nada
    if (index < 0 || index >= this.count) {
      return undefined;
    }

    // Avanzamos desde el inicio (head) hasta llegar al nodo buscado
    let current = this.head;
    for (let i = 0; i < index; i++) {
      current = current!.next;
    }

    if (!current) return undefined;

    // Reconectamos el nodo anterior con el siguiente
    if (current.prev) {
      current.prev.next = current.next;
    } else {
      // Si no tenía anterior, borramos el primero: actualizamos head
      this.head = current.next;
    }

    // Reconectamos el nodo siguiente con el anterior
    if (current.next) {
      current.next.prev = current.prev;
    } else {
      // Si no tenía siguiente, borramos el último: actualizamos tail
      this.tail = current.prev;
    }

    this.count--;
    return current.value;
  }

  // Devuelve cuántos elementos hay en la lista
  get size(): number {
    return this.count;
  }

  // Recorre la lista de inicio a fin y la devuelve como arreglo
  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;

    while (current) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }
}
