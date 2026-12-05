import { Injectable } from '@nestjs/common';

export interface User {
  id: number;
  email: string;
  passwordHash: string;
}

@Injectable()
export class UsersService {
  private readonly users: User[] = [];
  private nextId = 1;

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email.toLowerCase());
  }

  findById(id: number): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  create(email: string, passwordHash: string): User {
    const user = {
      id: this.nextId++,
      email: email.toLowerCase(),
      passwordHash,
    };
    this.users.push(user);
    return user;
  }
}
