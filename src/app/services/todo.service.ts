import { Injectable, signal, computed, inject, DestroyRef } from '@angular/core';

import { liveQuery } from 'dexie';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { from } from 'rxjs';

import { db } from '../database/todo.database';

import { Todo } from '../models/todo.model';

@Injectable({
  providedIn: 'root'
})
export class TodoService {

  private destroyRef = inject(DestroyRef);

  // All todos stored in IndexedDB
  private todosSignal = signal<Todo[]>([]);

  // Public readonly signal
  todos = this.todosSignal.asReadonly();

  // Loading state
  loading = signal<boolean>(true);

  // Error state
  error = signal<string | null>(null);

  // Computed values
  totalTodos = computed(() => this.todos().length);

  completedTodos = computed(
    () => this.todos().filter(todo => todo.completed).length
  );

  activeTodos = computed(
    () => this.todos().filter(todo => !todo.completed).length
  );

  constructor() {

    // Automatically listen for database changes
    from(liveQuery(() => db.todos.toArray()))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: (todos) => {

          this.todosSignal.set(todos);

          this.loading.set(false);

          this.error.set(null);

        },

        error: (err) => {

          console.error(err);

          this.error.set('Unable to load todos');

          this.loading.set(false);

        }

      });

  }

  // ADD TODO
  async addTodo(todo: Todo): Promise<number> {
    const { id: _id, ...newTodo } = todo;
    return db.todos.add(newTodo);
  }

  // UPDATE TODO
  async updateTodo(todo: Todo): Promise<void> {

    if (todo.id === undefined) {
      throw new Error('Todo ID is required');
    }

    const { id, ...changes } = todo;
    await db.todos.update(id, {
      ...changes,
      updatedAt: new Date()
    });

  }

  // DELETE TODO
  async deleteTodo(id: number): Promise<void> {

    await db.todos.delete(id);

  }

  // TOGGLE COMPLETED
  async toggleTodo(todo: Todo): Promise<void> {

    if (todo.id === undefined) {
      throw new Error('Todo ID is required');
    }

    await db.todos.update(todo.id, {

      completed: !todo.completed,

      updatedAt: new Date()

    });

  }

  // DELETE ALL COMPLETED
  async deleteCompleted(): Promise<void> {
    await db.todos.filter((todo) => todo.completed).delete();
  }

}