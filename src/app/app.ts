import { Component, computed, inject, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';

import { TodoService } from './services/todo.service';

import { Todo, TodoPriority } from './models/todo.model';

@Component({

  selector: 'app-root',

  standalone: true,

  imports: [FormsModule],

  templateUrl: './app.html',

  styleUrl: './app.scss'

})

export class AppComponent {

  todoService = inject(TodoService);

  // Form properties
  title = '';

  description = '';

  priority: TodoPriority = 'medium';

  dueDate = '';

  editingId: number | null = null;

  // Search
  searchText = signal('');

  // Filter
  selectedFilter = signal<'all' | 'active' | 'completed'>('all');

  // Computed filtered list
  filteredTodos = computed(() => {

    const todos = this.todoService.todos();

    const search = this.searchText().toLowerCase();

    const filter = this.selectedFilter();

    return todos.filter(todo => {

      const matchesSearch =
        todo.title.toLowerCase().includes(search) ||
        todo.description.toLowerCase().includes(search);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'active' && !todo.completed) ||
        (filter === 'completed' && todo.completed);

      return matchesSearch && matchesFilter;

    });

  });

  // ADD OR UPDATE
  async saveTodo(): Promise<void> {

    if (!this.title.trim()) return;

    const now = new Date();

    if (this.editingId !== null) {

      const existing = this.todoService.todos()
        .find(todo => todo.id === this.editingId);

      if (!existing) return;

      await this.todoService.updateTodo({

        ...existing,

        title: this.title.trim(),

        description: this.description.trim(),

        priority: this.priority,

        dueDate: this.dueDate || undefined,

        updatedAt: now

      });

    } else {

      await this.todoService.addTodo({

        title: this.title.trim(),

        description: this.description.trim(),

        completed: false,

        priority: this.priority,

        dueDate: this.dueDate || undefined,

        createdAt: now,

        updatedAt: now

      });

    }

    this.resetForm();

  }

  // EDIT
  editTodo(todo: Todo): void {

    if (!todo.id) return;

    this.editingId = todo.id;

    this.title = todo.title;

    this.description = todo.description;

    this.priority = todo.priority;

    this.dueDate = todo.dueDate || '';

  }

  // DELETE
  async deleteTodo(todo: Todo): Promise<void> {

    if (!todo.id) return;

    if (confirm('Delete this todo?')) {

      await this.todoService.deleteTodo(todo.id);

    }

  }

  // TOGGLE
  async toggleTodo(todo: Todo): Promise<void> {

    await this.todoService.toggleTodo(todo);

  }

  // RESET FORM
  resetForm(): void {

    this.title = '';

    this.description = '';

    this.priority = 'medium';

    this.dueDate = '';

    this.editingId = null;

  }

  // FILTER
  setFilter(filter: 'all' | 'active' | 'completed'): void {

    this.selectedFilter.set(filter);

  }

  // DELETE COMPLETED
  async clearCompleted(): Promise<void> {

    await this.todoService.deleteCompleted();

  }

}