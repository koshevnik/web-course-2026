import { NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Filter, Todo, TodoService } from './todo.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgFor, NgIf], // FormsModule — для [(ngModel)], NgFor/NgIf — для *ngFor/*ngIf
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // свойства компонента
  newText = '';
  filter: Filter = 'all';
  readonly filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'done', label: 'Выполненные' },
  ];

  // Dependency Injection: Angular сам создаёт TodoService и передаёт в конструктор
  constructor(private todoService: TodoService) {}

  // методы компонента
  get visibleTodos(): Todo[] {
    return this.todoService.getFiltered(this.filter);
  }

  get totalCount(): number {
    return this.todoService.getAll().length;
  }

  get activeCount(): number {
    return this.todoService.countActive();
  }

  get doneCount(): number {
    return this.todoService.countDone();
  }

  addTodo(): void {
    this.todoService.add(this.newText);
    this.newText = '';
  }

  toggleTodo(id: number): void {
    this.todoService.toggle(id);
  }

  removeTodo(id: number): void {
    this.todoService.remove(id);
  }

  clearDone(): void {
    this.todoService.clearDone();
  }

  // trackBy подсказывает Angular, как отличать элементы списка друг от друга (аналог key в React)
  trackById(_index: number, todo: Todo): number {
    return todo.id;
  }

  setFilter(filter: Filter): void {
    this.filter = filter;
  }
}
