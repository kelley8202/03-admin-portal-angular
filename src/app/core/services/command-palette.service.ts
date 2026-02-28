import { Injectable, HostListener } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommandPaletteService {
  private isOpenSubject = new BehaviorSubject<boolean>(false);
  public isOpen$ = this.isOpenSubject.asObservable();

  constructor() {
    // We attach the global keyboard listener here or in the root component
    // Typically better to do it in app.component, but doing logic here keeps it contained.
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
  }

  toggle() {
    this.isOpenSubject.next(!this.isOpenSubject.value);
  }

  open() {
    this.isOpenSubject.next(true);
  }

  close() {
    this.isOpenSubject.next(false);
  }

  private handleKeyDown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      // Prevent browser search/address bar focus
      event.preventDefault();
      this.toggle();
    }

    // Close on Escape key
    if (event.key === 'Escape' && this.isOpenSubject.value) {
      event.preventDefault();
      this.close();
    }
  }
}
