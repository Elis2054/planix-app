// Interacciones de tu recreación (JavaScript puro)
/* =========================================================
   PLANIX-APP · Lógica Principal 
   Estructura de datos: Lista Doblemente Enlazada (prev / next)
   ========================================================= */

const STORAGE_KEY = "planix_app_board_v1";

// Estructura de Nodo para la Lista Doblemente Enlazada
class CardNode {
    constructor({ id, title, description = "", column = "todo", priority = "media", dueDate = "2026-12-05" }) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.column = column;
        this.priority = priority;
        this.dueDate = dueDate;
        this.prev = null;
        this.next = null;
    }
}

// Lista Doblemente Enlazada por columna
class DoublyLinkedList {
    constructor() {
        this.head = null;
        this.tail = null;
        this.length = 0;
    }

    append(data) {
        const newNode = new CardNode(data);
        if (!this.head) {
            this.head = newNode;
            this.tail = newNode;
        } else {
            newNode.prev = this.tail;
            this.tail.next = newNode;
            this.tail = newNode;
        }
        this.length++;
        return newNode;
    }

    findById(id) {
        let current = this.head;
        while (current) {
            if (current.id === id) return current;
            current = current.next;
        }
        return null;
    }

    removeById(id) {
        const target = this.findById(id);
        if (!target) return null;

        if (target.prev) {
            target.prev.next = target.next;
        } else {
            this.head = target.next;
        }

        if (target.next) {
            target.next.prev = target.prev;
        } else {
            this.tail = target.prev;
        }

        target.prev = null;
        target.next = null;
        this.length--;
        return target;
    }

    // Intercambia posición con el nodo anterior (subir tarjeta)
    moveUp(id) {
        const node = this.findById(id);
        if (!node || !node.prev) return false;
        const prevNode = node.prev;

        const before = prevNode.prev;
        const after = node.next;

        if (before) before.next = node;
        else this.head = node;

        if (after) after.prev = prevNode;
        else this.tail = prevNode;

        node.prev = before;
        node.next = prevNode;
        prevNode.prev = node;
        prevNode.next = after;
        return true;
    }

    // Intercambia posición con el nodo siguiente (bajar tarjeta)
    moveDown(id) {
        const node = this.findById(id);
        if (!node || !node.next) return false;
        return this.moveUp(node.next.id);
    }

    toArray() {
        const result = [];
        let current = this.head;
        while (current) {
            result.push({
                id: current.id,
                title: current.title,
                description: current.description,
                column: current.column,
                priority: current.priority,
                dueDate: current.dueDate,
                prevId: current.prev ? current.prev.id : null,
                nextId: current.next ? current.next.id : null
            });
            current = current.next;
        }
        return result;
    }
}

// Datos iniciales de demostración para planix-app
const DEFAULT_CARDS = [
    {
        id: "card-101",
        title: "Documentar hallazgos en DevTools",
        description: "Capturar estructura DOM, estilos computados, peticiones JSON y auditoría Lighthouse.",
        column: "done",
        priority: "alta",
        dueDate: "2026-11-29"
    },
    {
        id: "card-102",
        title: "Diseñar paleta propia de planix-app",
        description: "Aplicar tonos índigo y cian con contraste WCAG AA/AAA distinto al sitio de referencia.",
        column: "doing",
        priority: "alta",
        dueDate: "2026-11-30"
    },
    {
        id: "card-103",
        title: "Implementar lista doblemente enlazada",
        description: "Gestionar punteros prev y next para reordenar tarjetas de forma predecible.",
        column: "doing",
        priority: "media",
        dueDate: "2026-12-01"
    },
    {
        id: "card-104",
        title: "Validar vistas a 375 px y 1280 px",
        description: "Comprobar que no exista desbordamiento horizontal en móvil ni saturación en escritorio.",
        column: "todo",
        priority: "media",
        dueDate: "2026-12-02"
    },
    {
        id: "card-105",
        title: "Completar PRD y crear release v0.1.0",
        description: "Redactar alcance del producto, modelo de datos inicial y grabar demo de 2 minutos.",
        column: "todo",
        priority: "baja",
        dueDate: "2026-12-04"
    }
];

// Estado global en memoria
const boardLists = {
    todo: new DoublyLinkedList(),
    doing: new DoublyLinkedList(),
    done: new DoublyLinkedList()
};

function loadState() {
    let raw = localStorage.getItem(STORAGE_KEY);
    let cards = raw ? JSON.parse(raw) : DEFAULT_CARDS;
    if (!Array.isArray(cards) || cards.length === 0) {
        cards = DEFAULT_CARDS;
    }

    boardLists.todo = new DoublyLinkedList();
    boardLists.doing = new DoublyLinkedList();
    boardLists.done = new DoublyLinkedList();

    cards.forEach((card) => {
        const targetCol = boardLists[card.column] ? card.column : "todo";
        boardLists[targetCol].append({ ...card, column: targetCol });
    });
}

function saveState() {
    const allCards = [
        ...boardLists.todo.toArray(),
        ...boardLists.doing.toArray(),
        ...boardLists.done.toArray()
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allCards));
}

// =========================================================
// LÓGICA PANTALLA 1: INICIO (index.html)
// =========================================================
function initHomePage() {
    const statTotal = document.getElementById("stat-total");
    if (!statTotal) return;

    const todoCount = boardLists.todo.length;
    const doingCount = boardLists.doing.length;
    const doneCount = boardLists.done.length;

    statTotal.textContent = todoCount + doingCount + doneCount;
    document.getElementById("stat-todo").textContent = todoCount;
    document.getElementById("stat-doing").textContent = doingCount;
    document.getElementById("stat-done").textContent = doneCount;
}

// =========================================================
// LÓGICA PANTALLA 2: TABLERO KANBAN (listado.html)
// =========================================================
function initBoardPage() {
    const listTodo = document.getElementById("list-todo");
    if (!listTodo) return;

    const searchInput = document.getElementById("search-input");
    const priorityFilter = document.getElementById("priority-filter");
    const filterStatus = document.getElementById("filter-status");
    const resetBtn = document.getElementById("btn-reset-demo");

    // Leer filtro desde URL (?filter=...) igual que en ingeniería inversa
    const params = new URLSearchParams(window.location.search);
    if (params.has("filter")) {
        searchInput.value = params.get("filter");
    }

    function renderBoard() {
        const query = searchInput.value.trim().toLowerCase();
        const priority = priorityFilter.value;

        // Actualizar URL sin recargar página
        const url = new URL(window.location.href);
        if (query) url.searchParams.set("filter", query);
        else url.searchParams.delete("filter");
        window.history.replaceState({}, "", url);

        let visibleTotal = 0;

        ["todo", "doing", "done"].forEach((colKey) => {
            const ul = document.getElementById(`list-${colKey}`);
            const countBadge = document.getElementById(`count-${colKey}`);
            ul.innerHTML = "";

            const nodes = boardLists[colKey].toArray();
            const filtered = nodes.filter((item) => {
                const matchesText = item.title.toLowerCase().includes(query);
                const matchesPrio = priority === "todas" || item.priority === priority;
                return matchesText && matchesPrio;
            });

            countBadge.textContent = filtered.length;
            visibleTotal += filtered.length;

            filtered.forEach((card) => {
                const li = document.createElement("li");
                li.className = "task-card";
                li.innerHTML = `
          <span class="badge badge-${card.priority}">${card.priority}</span>
          <a href="./detalle.html?id=${encodeURIComponent(card.id)}" class="card-title">${escapeHtml(card.title)}</a>
          <div class="card-footer">
            <div class="card-actions" role="group" aria-label="Reordenar tarjeta">
              <button type="button" class="btn btn-secondary btn-sm" data-action="up" data-col="${colKey}" data-id="${card.id}" title="Subir posición">↑</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="down" data-col="${colKey}" data-id="${card.id}" title="Bajar posición">↓</button>
            </div>
            <div class="card-actions" role="group" aria-label="Mover de columna">
              ${colKey !== "todo" ? `<button type="button" class="btn btn-secondary btn-sm" data-action="prevCol" data-col="${colKey}" data-id="${card.id}" title="Mover a la izquierda">←</button>` : ""}
              ${colKey !== "done" ? `<button type="button" class="btn btn-secondary btn-sm" data-action="nextCol" data-col="${colKey}" data-id="${card.id}" title="Mover a la derecha">→</button>` : ""}
            </div>
          </div>
        `;
                ul.appendChild(li);
            });
        });

        filterStatus.textContent =
            query || priority !== "todas"
                ? `Mostrando ${visibleTotal} tarjeta(s) filtrada(s)`
                : `Mostrando todas las tarjetas (${visibleTotal})`;
    }

    // Crear nuevas tarjetas en cada columna
    document.querySelectorAll(".add-card-form").forEach((form) => {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const targetCol = form.dataset.target;
            const input = form.querySelector("input[name='title']");
            const title = input.value.trim();
            if (!title) return;

            boardLists[targetCol].append({
                id: `card-${Date.now()}`,
                title,
                description: "Nueva tarea creada en planix-app.",
                column: targetCol,
                priority: "media",
                dueDate: "2026-12-05"
            });

            input.value = "";
            saveState();
            renderBoard();
        });
    });

    // Delegación de eventos para reordenar (lista doblemente enlazada) y mover columnas
    document.querySelector(".kanban-board").addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;
        const { action, col, id } = btn.dataset;
        const order = ["todo", "doing", "done"];
        const idx = order.indexOf(col);
        if (action === "up") {
            boardLists[col].moveUp(id);
        } else if (action === "down") {
            boardLists[col].moveDown(id);
        } else if (action === "nextCol" && idx < order.length - 1) {
            const removed = boardLists[col].removeById(id);
            if (removed) {
                const nextCol = order[idx + 1];
                removed.column = nextCol;
                boardLists[nextCol].append(removed);
            }
        } else if (action === "prevCol" && idx > 0) {
            const removed = boardLists[col].removeById(id);
            if (removed) {
                const prevCol = order[idx - 1];
                removed.column = prevCol;
                boardLists[prevCol].append(removed);
            }
        }

        saveState();
        renderBoard();
    });
    searchInput.addEventListener("input", renderBoard);
    priorityFilter.addEventListener("change", renderBoard);
    resetBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        loadState();
        renderBoard();
    });
    renderBoard();
}

// =========================================================
// LÓGICA PANTALLA 3: DETALLE DE TARJETA (detalle.html)
// =========================================================
function initDetailPage() {
    const form = document.getElementById("detail-form");
    if (!form) return;
    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    // Buscar tarjeta solicitada o cargar la primera disponible
    let foundNode = null;
    for (const col of ["todo", "doing", "done"]) {
        if (requestedId) {
            foundNode = boardLists[col].findById(requestedId);
        }
        if (!foundNode && !requestedId && boardLists[col].head) {
            foundNode = boardLists[col].head;
        }
        if (foundNode) break;
    }
    if (!foundNode) return;
    const titleInput = document.getElementById("detail-title");
    const descInput = document.getElementById("detail-desc");
    const colSelect = document.getElementById("detail-column");
    const prioSelect = document.getElementById("detail-priority");
    const dateInput = document.getElementById("detail-date");
    const pointersText = document.getElementById("node-pointers");
    const feedback = document.getElementById("detail-feedback");
    const deleteBtn = document.getElementById("btn-delete-card");

    titleInput.value = foundNode.title;
    descInput.value = foundNode.description;
    colSelect.value = foundNode.column;
    prioSelect.value = foundNode.priority;
    dateInput.value = foundNode.dueDate;

    const prevLabel = foundNode.prev ? foundNode.prev.id : "null";
    const nextLabel = foundNode.next ? foundNode.next.id : "null";
    pointersText.textContent = "prev: " + prevLabel + " · next: " + nextLabel;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const oldCol = foundNode.column;
        const newCol = colSelect.value;
        foundNode.title = titleInput.value.trim();
        foundNode.description = descInput.value.trim();
        foundNode.priority = prioSelect.value;
        foundNode.dueDate = dateInput.value;

        if (oldCol !== newCol) {
            const moved = boardLists[oldCol].removeById(foundNode.id);
            if (moved) {
                moved.column = newCol;
                boardLists[newCol].append(moved);
            }
        }

        saveState();
        feedback.textContent = "Cambios guardados correctamente en planix-app.";
    });

    deleteBtn.addEventListener("click", () => {
        boardLists[foundNode.column].removeById(foundNode.id);
        saveState();
        window.location.href = "./listado.html";
    });
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

// Inicialización general
document.addEventListener("DOMContentLoaded", () => {
    loadState();
    initHomePage();
    initBoardPage();
    initDetailPage();
});
