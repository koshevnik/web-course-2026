import { Injectable } from '@angular/core';

export interface Todo {
  id: number;
  text: string;
  done: boolean;
}

export type Filter = 'all' | 'active' | 'done';

/**
 * Сервис хранит задачи и умеет с ними работать.
 * Компонент только показывает данные и вызывает методы сервиса.
 * (В React это был бы useState в родителе + функции, переданные через props.)
 */
@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly storageKey = 'todo-angular';
  private todos: Todo[] = [];
  private nextId = 1;

  constructor() {
    this.load();
  }

  getAll(): Todo[] {
    return this.todos;
  }

  getFiltered(filter: Filter): Todo[] {
    if (filter === 'active') return this.todos.filter((t) => !t.done);
    if (filter === 'done') return this.todos.filter((t) => t.done);
    return this.todos;
  }

  add(text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    this.todos.push({ id: this.nextId++, text: trimmed, done: false });
    this.save();
  }

  toggle(id: number): void {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      todo.done = !todo.done;
      this.save();
    }
  }

  remove(id: number): void {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.save();
  }

  clearDone(): void {
    this.todos = this.todos.filter((t) => !t.done);
    this.save();
  }

  countActive(): number {
    return this.todos.filter((t) => !t.done).length;
  }

  countDone(): number {
    return this.todos.filter((t) => t.done).length;
  }

  private save(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
  }

  private load(): void {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        this.todos = JSON.parse(raw);
        this.nextId = this.todos.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      }
    } catch {
      this.todos = []; // в localStorage лежит мусор — начинаем с пустого списка
    }
  }
}
