import { Component, inject, HostListener, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { NotificationService } from '../../core/services/notification.service';
import { ProductFormComponent } from './product-form/product-form.component';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductFormComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss'
})
export class ProductsComponent {
  Math = Math;
  productService = inject(ProductService);
  notificationService = inject(NotificationService);

  @ViewChild('searchInputRef') searchInputRef!: ElementRef<HTMLInputElement>;


  // Expose observables up to the template
  productsData$ = this.productService.filteredProducts$;
  loading$ = this.productService.loading$;
  searchTerm$ = this.productService.searchTerm$;
  categoryFilter$ = this.productService.categoryFilter$;
  page$ = this.productService.page$;

  // UI State
  isFormOpen = false;

  // Local state for search to debounce input
  searchInput = '';
  private searchSubject = new Subject<string>();

  constructor() {
    // Setup debounce for search input so we don't fire search on every single keystroke
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      this.productService.updateSearchTerm(term);
    });
  }

  // Form Management
  openAddForm() {
    this.isFormOpen = true;
  }

  closeAddForm() {
    this.isFormOpen = false;
  }

  handleSaveProduct(productData: any) {
    this.productService.addProduct(productData);
    this.notificationService.notify(
      'New Product Created',
      `You successfully added "${productData.name}" to the catalog.`,
      'product'
    );
    this.isFormOpen = false;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
      event.preventDefault(); // Prevent default browser behavior (e.g. search bar)
      if (this.searchInputRef) {
        this.searchInputRef.nativeElement.focus();
      }
    }
  }

  onSearchChange(term: string) {
    this.searchInput = term;
    this.searchSubject.next(term);
  }

  onCategoryChange(event: any) {
    this.productService.updateCategoryFilter(event.target.value);
  }

  changePage(newPage: number) {
    this.productService.changePage(newPage);
  }

  // Helper for pagination UI
  getPagesArray(total: number, pageSize: number): number[] {
    const totalPages = Math.ceil(total / pageSize);
    return Array.from({ length: totalPages }).map((_, i) => i + 1);
  }

  exportToExcel() {
    this.productsData$.subscribe(response => {
      const products = response.data;
      if (!products || products.length === 0) return;

      const dataRows = products.map(p => ({
        'ID': p.id,
        'Name': p.name,
        'Category': p.category,
        'Price': p.price,
        'Stock': p.stock,
        'Status': p.status
      }));

      const worksheet = XLSX.utils.json_to_sheet(dataRows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

      XLSX.writeFile(workbook, `Products_Export_${new Date().getTime()}.xlsx`);
    }).unsubscribe();
  }
}
