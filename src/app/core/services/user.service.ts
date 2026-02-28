import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  status: 'Active' | 'Inactive';
  avatarUrl: string;
  lastLogin: Date;
}

const MOCK_USERS: UserProfile[] = [
  { id: '1', name: 'Alena Geisler', email: 'alena.g@example.com', role: 'Admin', status: 'Active', avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150', lastLogin: new Date() },
  { id: '2', name: 'Marcus Chen', email: 'm.chen@example.com', role: 'Editor', status: 'Active', avatarUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=150', lastLogin: new Date(Date.now() - 86400000) },
  { id: '3', name: 'Sophie Laurent', email: 'sophie.l@example.com', role: 'Viewer', status: 'Inactive', avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150', lastLogin: new Date(Date.now() - 86400000 * 5) },
  { id: '4', name: 'David Kim', email: 'david.k@example.com', role: 'Editor', status: 'Active', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150', lastLogin: new Date(Date.now() - 86400000 * 2) },
  { id: '5', name: 'Elena Rostova', email: 'elena.r@example.com', role: 'Viewer', status: 'Active', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150', lastLogin: new Date(Date.now() - 3600000) },
  { id: '6', name: 'James Wilson', email: 'j.wilson@example.com', role: 'Admin', status: 'Inactive', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150', lastLogin: new Date(Date.now() - 86400000 * 10) },
];

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private usersSubject = new BehaviorSubject<UserProfile[]>(MOCK_USERS);
  public users$ = this.usersSubject.asObservable();

  constructor() { }

  getUsers(): Observable<UserProfile[]> {
    return this.users$.pipe(delay(600)); // Simulate network latency
  }

  addUser(user: Omit<UserProfile, 'id' | 'lastLogin'>): Observable<UserProfile> {
    const newUser: UserProfile = {
      ...user,
      id: Math.random().toString(36).substr(2, 9),
      lastLogin: new Date()
    };

    return of(newUser).pipe(
      delay(500),
      map(u => {
        const currentUsers = this.usersSubject.value;
        this.usersSubject.next([u, ...currentUsers]);
        return u;
      })
    );
  }

  updateUserStatus(id: string, status: 'Active' | 'Inactive') {
    const currentUsers = this.usersSubject.value;
    const updatedUsers = currentUsers.map(u => u.id === id ? { ...u, status } : u);
    this.usersSubject.next(updatedUsers);
  }

  deleteUser(id: string) {
    const currentUsers = this.usersSubject.value;
    this.usersSubject.next(currentUsers.filter(u => u.id !== id));
  }
}
