import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, of } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'Active' | 'Inactive';
  imageUrl: string;
}

// Generate Mock Data
const MOCK_PRODUCTS: Product[] = Array.from({ length: 45 }).map((_, i) => ({
  id: `p${i + 1}`,
  name: i % 2 === 0 ? `iPhone ${15 - (i % 3)} Pro Max` : `MacBook Pro M${(i % 3) + 1}`,
  category: i % 2 === 0 ? 'Phones' : 'Laptops',
  price: 20000000 + (Math.random() * 20000000),
  stock: Math.floor(Math.random() * 50),
  status: Math.random() > 0.2 ? 'Active' : 'Inactive',
  imageUrl: i % 2 === 0
    ? 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=100'
    : 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=100'
}));

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  // Master data state
  private productsSubject = new BehaviorSubject<Product[]>(MOCK_PRODUCTS);
  public products$ = this.productsSubject.asObservable();

  // Filter states
  private searchTermSubject = new BehaviorSubject<string>('');
  private categoryFilterSubject = new BehaviorSubject<string>('All');

  // Pagination states
  private pageSubject = new BehaviorSubject<number>(1);
  private pageSizeSubject = new BehaviorSubject<number>(10);

  // Loading state
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor() { }

  // Expose methods to change state
  updateSearchTerm(term: string) {
    this.searchTermSubject.next(term);
    this.pageSubject.next(1); // Reset to page 1 on search
  }

  updateCategoryFilter(category: string) {
    this.categoryFilterSubject.next(category);
    this.pageSubject.next(1); // Reset to page 1 on filter
  }

  changePage(page: number) {
    this.pageSubject.next(page);
  }

  // Reactive Data Stream combining all filters and pagination
  public filteredProducts$: Observable<PaginatedResponse<Product>> = combineLatest([
    this.productsSubject,
    this.searchTermSubject,
    this.categoryFilterSubject,
    this.pageSubject,
    this.pageSizeSubject
  ]).pipe(
    tap(() => this.loadingSubject.next(true)), // Set loading true when any input changes
    delay(400), // Simulate network latency
    map(([products, search, category, page, pageSize]) => {
      // 1. Filter
      let filtered = products;

      if (search) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
      }

      if (category !== 'All') {
        filtered = filtered.filter(p => p.category === category);
      }

      // 2. Paginate
      const total = filtered.length;
      const startIndex = (page - 1) * pageSize;
      const paginatedData = filtered.slice(startIndex, startIndex + pageSize);

      return {
        data: paginatedData,
        total,
        page,
        pageSize
      };
    }),
    tap(() => this.loadingSubject.next(false)) // Data ready, set loading false
  );

  // Simulate API Call for Unique Validation Validation
  checkProductNameExists(name: string): Observable<boolean> {
    const exists = this.productsSubject.value.some(
      p => p.name.toLowerCase() === name.toLowerCase()
    );
    return of(exists).pipe(delay(800)); // Simulate 800ms server response time
  }

  // Add a new product wrapper for the form data
  addProduct(productData: any) {
    const newProduct: Product = {
      id: 'p' + (this.productsSubject.value.length + 1),
      name: productData.name,
      category: productData.category,
      price: productData.price,
      stock: productData.stock,
      status: productData.status,
      imageUrl: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?q=80&w=100' // Placeholder
    };

    // Immutable update to trigger Subject subscribers
    const updatedProducts = [newProduct, ...this.productsSubject.value];
    this.productsSubject.next(updatedProducts);

    // Force reset filters to see the new product clearly on page 1
    this.updateSearchTerm('');
    this.updateCategoryFilter('All');
  }

  // Expose observables for UI to bind to
  public searchTerm$ = this.searchTermSubject.asObservable();
  public categoryFilter$ = this.categoryFilterSubject.asObservable();
  public page$ = this.pageSubject.asObservable();
}
