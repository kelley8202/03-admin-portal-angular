import { Component, inject, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommandPaletteService } from '../../../core/services/command-palette.service';
import { Subscription } from 'rxjs';

interface CommandItem {
  id: string;
  title: string;
  icon: string; // SVG path
  route: string;
  category: 'Pages' | 'Actions';
}

const COMMANDS: CommandItem[] = [
  { id: '1', title: 'Go to Dashboard', icon: '<path d="M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z"/>', route: '/admin/dashboard', category: 'Pages' },
  { id: '2', title: 'Manage Users & Roles', icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', route: '/admin/users', category: 'Pages' },
  { id: '3', title: 'E-commerce Products', icon: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>', route: '/admin/products', category: 'Pages' },
  { id: '4', title: 'Orders & Invoices', icon: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', route: '/admin/orders', category: 'Pages' },
  { id: '5', title: 'Inventory & Vouchers', icon: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>', route: '/admin/vouchers', category: 'Pages' },
  { id: '6', title: 'Profile Settings', icon: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>', route: '/admin/users', category: 'Actions' },
  { id: '7', title: 'Logout Account', icon: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>', route: '/login', category: 'Actions' },
];

@Component({
  selector: 'app-cmdk',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cmdk.component.html',
  styleUrl: './cmdk.component.scss'
})
export class CmdkComponent implements OnInit, OnDestroy, AfterViewInit {
  paletteService = inject(CommandPaletteService);
  router = inject(Router);

  @ViewChild('cmdkInput') cmdkInput!: ElementRef<HTMLInputElement>;

  isOpen = false;
  searchQuery = '';
  selectedIndex = 0;

  private sub!: Subscription;

  filteredCommands: CommandItem[] = COMMANDS;

  ngOnInit() {
    this.sub = this.paletteService.isOpen$.subscribe((open: boolean) => {
      this.isOpen = open;
      if (open) {
        this.resetState();
        // Give time for DOM to render then focus
        setTimeout(() => {
          if (this.cmdkInput) {
            this.cmdkInput.nativeElement.focus();
          }
        }, 50);
      }
    });

    // Handle global keyboard nav inside the component when open
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
  }

  ngAfterViewInit() {
    // Also try focusing here just in case
    if (this.isOpen && this.cmdkInput) {
      this.cmdkInput.nativeElement.focus();
    }
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
  }

  resetState() {
    this.searchQuery = '';
    this.selectedIndex = 0;
    this.filteredCommands = COMMANDS;
  }

  closePalette() {
    this.paletteService.close();
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.selectedIndex = 0;

    if (!query.trim()) {
      this.filteredCommands = COMMANDS;
      return;
    }

    const lowerQuery = query.toLowerCase();
    this.filteredCommands = COMMANDS.filter(cmd =>
      cmd.title.toLowerCase().includes(lowerQuery) ||
      cmd.category.toLowerCase().includes(lowerQuery)
    );
  }

  handleKeyDown = (event: Event) => {
    if (!this.isOpen) return;
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.key === 'ArrowDown') {
      keyboardEvent.preventDefault();
      this.selectedIndex = (this.selectedIndex + 1) % this.filteredCommands.length;
    }
    else if (keyboardEvent.key === 'ArrowUp') {
      keyboardEvent.preventDefault();
      this.selectedIndex = (this.selectedIndex - 1 + this.filteredCommands.length) % this.filteredCommands.length;
    }
    else if (keyboardEvent.key === 'Enter') {
      keyboardEvent.preventDefault();
      this.executeCommand();
    }
  }

  executeCommand(index?: number) {
    const targetIndex = index !== undefined ? index : this.selectedIndex;
    if (this.filteredCommands.length > targetIndex) {
      const selectedCmd = this.filteredCommands[targetIndex];
      this.router.navigate([selectedCmd.route]);
      this.closePalette();
    }
  }

  // Prevent clicks inside modal from closing it
  stopPropagation(event: Event) {
    event.stopPropagation();
  }
}
