import Dexie, { Table } from 'dexie';

import { Todo } from '../models/todo.model';

export class TodoDatabase extends Dexie {

  todos!: Table<Todo, number>;

  constructor() {

    super('TodoDatabase');

    this.version(1).stores({

      todos: `
        ++id,
        title,
        priority,
        dueDate,
        createdAt
      `

    });

  }

}

export const db = new TodoDatabase();