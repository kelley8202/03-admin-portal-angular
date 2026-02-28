import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { UserService, UserProfile } from '../../core/services/user.service';
import { Observable, combineLatest } from 'rxjs';
import { map, startWith, debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss'
})
export class UsersComponent implements OnInit {
  userService = inject(UserService);

  searchControl = new FormControl('');
  roleControl = new FormControl('All');
  statusControl = new FormControl('All');

  filteredUsers$!: Observable<UserProfile[]>;

  showAddModal = false;
  isSubmitting = false;

  userForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    role: new FormControl<'Admin' | 'Editor' | 'Viewer'>('Viewer', [Validators.required]),
    status: new FormControl<'Active' | 'Inactive'>('Active', [Validators.required]),
    avatarUrl: new FormControl('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150', [Validators.required])
  });

  ngOnInit() {
    const search$ = this.searchControl.valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      map(val => (val || '').toLowerCase())
    );

    const role$ = this.roleControl.valueChanges.pipe(startWith('All'));
    const status$ = this.statusControl.valueChanges.pipe(startWith('All'));

    this.filteredUsers$ = combineLatest([
      this.userService.users$,
      search$,
      role$,
      status$
    ]).pipe(
      map(([users, search, role, status]) => {
        return users.filter(user => {
          const matchSearch = user.name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search);
          const matchRole = role === 'All' || user.role === role;
          const matchStatus = status === 'All' || user.status === status;
          return matchSearch && matchRole && matchStatus;
        });
      })
    );
  }

  toggleStatus(id: string, currentStatus: 'Active' | 'Inactive') {
    this.userService.updateUserStatus(id, currentStatus === 'Active' ? 'Inactive' : 'Active');
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to remove this user?')) {
      this.userService.deleteUser(id);
    }
  }

  openAddModal() {
    this.userForm.reset({
      name: '',
      email: '',
      role: 'Viewer',
      status: 'Active',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150'
    });
    this.showAddModal = true;
  }

  closeAddModal() {
    this.showAddModal = false;
  }

  submitUser() {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const formValue = this.userForm.value;

    this.userService.addUser({
      name: formValue.name!,
      email: formValue.email!,
      role: formValue.role as 'Admin' | 'Editor' | 'Viewer',
      status: formValue.status as 'Active' | 'Inactive',
      avatarUrl: formValue.avatarUrl!
    }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.closeAddModal();
      },
      error: () => {
        this.isSubmitting = false;
      }
    });
  }
}
