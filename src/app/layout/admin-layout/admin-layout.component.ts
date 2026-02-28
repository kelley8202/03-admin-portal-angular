import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService, ThemeMode } from '../../core/services/theme.service';
import { CmdkComponent } from '../../shared/components/cmdk/cmdk.component';
import { NotificationBellComponent } from '../../shared/components/notification-bell/notification-bell.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, CmdkComponent, NotificationBellComponent],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  themeService = inject(ThemeService);
  currentUser$ = this.authService.currentUser$;

  // Expose theme$ to view
  theme$ = this.themeService.theme$;

  logout() {
    this.authService.logout();
    // Redirect logic typically handled by subscribing, but for simplicity:
    window.location.href = '/login';
  }

  changeRole(event: Event) {
    const target = event.target as HTMLSelectElement;
    const newRole = target.value as 'Admin' | 'Editor' | 'Viewer';
    this.authService.setRole(newRole);
    // Reload to apply route guards
    window.location.reload();
  }
}
