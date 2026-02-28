import { Injectable } from '@angular/core';
import { Subject, Observable, interval, merge } from 'rxjs';
import { scan, map, startWith } from 'rxjs/operators';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: Date;
  read: boolean;
  type: 'order' | 'system' | 'product';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  // Manual unread count decrement
  private readActions$ = new Subject<string>();

  // Manual actions (e.g user adds a product)
  private manualActivities$ = new Subject<AppNotification>();

  // Fake WebSocket stream (every 15 seconds)
  private fakeServerPush$ = interval(15000).pipe(
    map(i => {
      const types: ('order' | 'system' | 'product')[] = ['order', 'system', 'product'];
      const messages = [
        'New order #ORD-089 placed on Zalo Store.',
        'System update completed successfully.',
        'Low stock alert for iPhone 15 Pro.',
        'Payment received for Order #ORD-088.',
        'New user registered via Zalo Login.'
      ];
      return {
        id: `sys-${Date.now()}-${i}`,
        title: types[i % types.length] === 'order' ? 'New Order' : (types[i % types.length] === 'product' ? 'Inventory Alert' : 'System Message'),
        message: messages[i % messages.length],
        time: new Date(),
        read: false,
        type: types[i % types.length]
      } as AppNotification;
    })
  );

  // Initial State
  private initialNotifications: AppNotification[] = [
    {
      id: 'init-1',
      title: 'Welcome back!',
      message: 'Admin portal is ready for today.',
      time: new Date(Date.now() - 3600000), // 1 hour ago
      read: true,
      type: 'system'
    },
    {
      id: 'init-2',
      title: 'Weekly Report',
      message: 'Your weekly sales report is generated.',
      time: new Date(Date.now() - 86400000), // 1 day ago
      read: true,
      type: 'system'
    }
  ];

  // The Magic of RxJS: Merge the streams and accumulate the state with scan!
  public notifications$: Observable<AppNotification[]> = merge(
    this.fakeServerPush$,
    this.manualActivities$,
    this.readActions$.pipe(map(id => ({ type: 'MARK_READ', id })))
  ).pipe(
    scan((acc: AppNotification[], curr: any) => {
      // Handle mark as read action
      if (curr.type === 'MARK_READ') {
        return acc.map(n => n.id === curr.id ? { ...n, read: true } : n);
      }
      // Handle new notifications (prepend)
      return [curr as AppNotification, ...acc].slice(0, 50); // Keep max 50 items
    }, this.initialNotifications),
    startWith(this.initialNotifications)
  );

  // Derived state: calculate unread count
  public unreadCount$: Observable<number> = this.notifications$.pipe(
    map(notifs => notifs.filter(n => !n.read).length)
  );

  constructor() { }

  // Expose method to trigger from other components
  notify(title: string, message: string, type: 'order' | 'system' | 'product' = 'system') {
    this.manualActivities$.next({
      id: `man-${Date.now()}`,
      title,
      message,
      time: new Date(),
      read: false,
      type
    });
  }

  markAsRead(id: string) {
    this.readActions$.next(id);
  }

  markAllAsRead(notifications: AppNotification[]) {
    notifications.filter(n => !n.read).forEach(n => this.markAsRead(n.id));
  }
}
