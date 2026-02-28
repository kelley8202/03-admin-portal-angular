import { Component, inject, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MessageService, SupportTicket } from './message.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.scss'
})
export class MessagesComponent implements OnInit, AfterViewChecked {
  messageService = inject(MessageService);
  tickets$!: Observable<SupportTicket[]>;

  selectedTicket: SupportTicket | null = null;
  messageControl = new FormControl('');

  @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

  ngOnInit() {
    this.tickets$ = this.messageService.getTickets();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
    } catch (err) { }
  }

  selectTicket(ticket: SupportTicket) {
    this.selectedTicket = ticket;
    if (ticket.unreadCount > 0) {
      this.messageService.markAsRead(ticket.id);
    }
    setTimeout(() => this.scrollToBottom(), 100);
  }

  sendMessage() {
    const text = this.messageControl.value?.trim();
    if (text && this.selectedTicket) {
      this.messageService.sendMessage(this.selectedTicket.id, text);
      this.messageControl.reset();

      // Refresh selected ticket reference
      this.messageService.getTicket(this.selectedTicket.id).subscribe(t => {
        if (t) this.selectedTicket = t;
      });
    }
  }
}
