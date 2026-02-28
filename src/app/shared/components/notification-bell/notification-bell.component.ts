import { Component, inject, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <!-- Bell Button -->
      <button 
        (click)="toggleMenu()"
        class="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="animate-[wiggle_1s_ease-in-out_infinite]" [class.animate-none]="(unreadCount$ | async) === 0"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
        
        <!-- Unread Badge Ping -->
        <span 
          *ngIf="(unreadCount$ | async) as count" 
          class="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border border-white flex items-center justify-center shadow-sm"
        >
          <span class="absolute inline-flex w-full h-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
        </span>
      </button>

      <div 
        *ngIf="isOpen" 
        class="absolute right-0 mt-2 w-80 sm:w-96 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] border border-slate-200 dark:border-slate-800 overflow-hidden z-[70] transform origin-top-right animate-slide-down flex flex-col max-h-[500px]"
      >
        <!-- Header -->
        <div class="px-5 py-3 border-b border-slate-100/80 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50 transition-colors">
          <h3 class="font-bold text-slate-800 dark:text-slate-200">Notifications</h3>
          
          <button 
            *ngIf="notifications.length > 0"
            (click)="markAllAsRead()"
            class="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
          >
            Mark all as read
          </button>
        </div>

        <!-- Feed Body -->
        <div class="overflow-y-auto custom-scrollbar flex-1 relative min-h-[150px]">
          
          <!-- Empty State -->
          <div *ngIf="notifications.length === 0" class="absolute inset-0 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-6 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-3 opacity-50"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            <p class="font-medium text-slate-600 dark:text-slate-400">You're all caught up!</p>
            <p class="text-xs mt-1">No new notifications in the feed.</p>
          </div>

          <!-- Notification Items list -->
          <div class="divide-y divide-slate-100/60 dark:divide-slate-800/60 border-b border-slate-100/60 dark:border-slate-800/60">
            <div 
              *ngFor="let notif of notifications" 
              class="px-5 py-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors flex gap-4 cursor-pointer relative group"
              [ngClass]="notif.read ? 'opacity-70' : 'bg-blue-50/30 dark:bg-blue-900/20'"
              (click)="markAsRead(notif.id)"
            >
              <!-- Unread status dot -->
              <div *ngIf="!notif.read" class="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              
              <!-- Icon -->
              <div 
                class="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border"
                [ngClass]="getIconClasses(notif.type, notif.read)"
              >
                <!-- SVG based on type -->
                <svg *ngIf="notif.type === 'order'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>
                <svg *ngIf="notif.type === 'product'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
                <svg *ngIf="notif.type === 'system'" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold text-slate-800" [ngClass]="notif.read ? 'text-slate-700 dark:text-slate-400' : 'text-slate-900 dark:text-slate-200'">{{ notif.title }}</p>
                <p class="text-xs text-slate-500 dark:text-slate-400/80 mt-0.5 line-clamp-2 leading-relaxed">{{ notif.message }}</p>
                <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-medium flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  {{ notif.time | date:'shortTime' }}
                </p>
              </div>
            </div>
          </div>
          
        </div>

        <!-- Footer -->
        <a href="#" class="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-blue-600 transition-colors block">
          View all notifications
        </a>
      </div>
    </div>
  `,
  styles: `
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
    
    @keyframes wiggle {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-10deg); }
      50% { transform: rotate(10deg); }
      75% { transform: rotate(-5deg); }
    }
    .animate-\\[wiggle_1s_ease-in-out_infinite\\] {
      animation: wiggle 1s ease-in-out infinite;
    }
  `
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  private el = inject(ElementRef);
  notificationService = inject(NotificationService);

  isOpen = false;
  notifications: AppNotification[] = [];
  private sub!: Subscription;

  // Bind directly to service Observables for the template to digest via async pipe
  unreadCount$ = this.notificationService.unreadCount$;

  ngOnInit() {
    this.sub = this.notificationService.notifications$.subscribe(data => {
      this.notifications = data;
    });
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
  }

  toggleMenu() {
    this.isOpen = !this.isOpen;
  }

  markAsRead(id: string) {
    this.notificationService.markAsRead(id);
  }

  markAllAsRead() {
    this.notificationService.markAllAsRead(this.notifications);
  }

  getIconClasses(type: string, read: boolean = false): string {
    const opacityClass = read ? 'opacity-60' : '';
    switch (type) {
      case 'order': return `bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800/50 ${opacityClass}`;
      case 'product': return `bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50 ${opacityClass}`;
      default: return `bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/50 ${opacityClass}`;
    }
  }

  // Click outside to close
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.isOpen && !this.el.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }
}
