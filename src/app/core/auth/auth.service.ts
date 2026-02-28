import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Also expose a signal for newer Angular 19 pattern if needed
  public currentUserSignal = signal<User | null>(null);

  constructor() {
    const savedUser = localStorage.getItem('admin_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      this.currentUserSubject.next(parsedUser);
      this.currentUserSignal.set(parsedUser);
    }
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): Observable<User> {
    const mockUser: User = {
      id: 'usr123',
      name: 'Super Admin',
      email: email,
      role: 'Admin'
    };

    // Simulate API delay
    return of(mockUser).pipe(
      delay(800),
      tap(user => {
        localStorage.setItem('admin_user', JSON.stringify(user));
        this.currentUserSubject.next(user);
        this.currentUserSignal.set(user);
      })
    );
  }

  logout() {
    localStorage.removeItem('admin_user');
    this.currentUserSubject.next(null);
    this.currentUserSignal.set(null);
  }

  // Helper method for easy testing of RBAC
  setRole(role: 'Admin' | 'Editor' | 'Viewer') {
    const user = this.currentUserSubject.value;
    if (user) {
      const updatedUser = { ...user, role: role };
      localStorage.setItem('admin_user', JSON.stringify(updatedUser));
      this.currentUserSubject.next(updatedUser);
      this.currentUserSignal.set(updatedUser);
    }
  }
}
