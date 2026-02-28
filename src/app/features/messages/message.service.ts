import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  isMine: boolean;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  customerName: string;
  customerAvatar: string;
  subject: string;
  status: 'Open' | 'In Progress' | 'Closed';
  priority: 'High' | 'Medium' | 'Low';
  lastMessageAt: Date;
  unreadCount: number;
  messages: ChatMessage[];
}

const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-1049',
    customerId: 'cust_01',
    customerName: 'Sarah Jenkins',
    customerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    subject: 'Issue with payment gateway',
    status: 'Open',
    priority: 'High',
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 5), // 5 mins ago
    unreadCount: 2,
    messages: [
      { id: 'm1', senderId: 'cust_01', text: 'Hi, I tried to checkout but it failed 3 times.', timestamp: new Date(Date.now() - 1000 * 60 * 10), isMine: false },
      { id: 'm2', senderId: 'cust_01', text: 'It says my card is not supported?', timestamp: new Date(Date.now() - 1000 * 60 * 5), isMine: false },
    ]
  },
  {
    id: 'TKT-1048',
    customerId: 'cust_02',
    customerName: 'Michael Chang',
    customerAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=150',
    subject: 'How to update billing email?',
    status: 'In Progress',
    priority: 'Medium',
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 45), // 45 mins ago
    unreadCount: 0,
    messages: [
      { id: 'm3', senderId: 'cust_02', text: 'Hello, where can I change my billing email address?', timestamp: new Date(Date.now() - 1000 * 60 * 60), isMine: false },
      { id: 'm4', senderId: 'admin', text: 'Hi Michael! You can update it under Settings > Billing Preferences.', timestamp: new Date(Date.now() - 1000 * 60 * 50), isMine: true },
      { id: 'm5', senderId: 'cust_02', text: 'Got it, thanks!', timestamp: new Date(Date.now() - 1000 * 60 * 45), isMine: false },
    ]
  },
  {
    id: 'TKT-1047',
    customerId: 'cust_03',
    customerName: 'Elena Rodriguez',
    customerAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    subject: 'Bug report: Mobile view cutoff',
    status: 'Open',
    priority: 'Low',
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    unreadCount: 1,
    messages: [
      { id: 'm6', senderId: 'cust_03', text: 'The dashboard looks weird on my iPhone mini.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), isMine: false },
    ]
  }
];

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private ticketsSubject = new BehaviorSubject<SupportTicket[]>(MOCK_TICKETS);
  public tickets$ = this.ticketsSubject.asObservable();

  constructor() { }

  getTickets(): Observable<SupportTicket[]> {
    return this.tickets$;
  }

  getTicket(id: string): Observable<SupportTicket | undefined> {
    return this.tickets$.pipe(
      map(tickets => tickets.find(t => t.id === id))
    );
  }

  markAsRead(ticketId: string) {
    const tickets = this.ticketsSubject.value;
    const updated = tickets.map(t => t.id === ticketId ? { ...t, unreadCount: 0 } : t);
    this.ticketsSubject.next(updated);
  }

  sendMessage(ticketId: string, text: string) {
    const tickets = this.ticketsSubject.value;
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);

    if (ticketIndex > -1) {
      const ticket = tickets[ticketIndex];
      const newMessage: ChatMessage = {
        id: 'msg_' + Math.random().toString(36).substr(2, 9),
        senderId: 'admin',
        text,
        timestamp: new Date(),
        isMine: true
      };

      const updatedTicket = {
        ...ticket,
        status: ticket.status === 'Open' ? 'In Progress' : ticket.status,
        lastMessageAt: new Date(),
        messages: [...ticket.messages, newMessage]
      } as SupportTicket;

      const updatedTickets = [...tickets];
      updatedTickets[ticketIndex] = updatedTicket;

      // Move to top
      updatedTickets.sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());

      this.ticketsSubject.next(updatedTickets);
    }
  }
}
