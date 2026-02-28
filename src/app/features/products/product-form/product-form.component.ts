import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ProductService } from '../../../core/services/product.service';
import { Observable, timer, of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" (click)="close.emit()"></div>
      
      <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden relative z-10 animate-slide-up flex flex-col max-h-[90vh] border border-transparent dark:border-slate-800 transition-colors">
        <!-- Header -->
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
          <h3 class="text-xl font-bold text-slate-800 dark:text-slate-200">Add New Product</h3>
          <button (click)="close.emit()" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <!-- Form Body -->
        <div class="p-6 overflow-y-auto custom-scrollbar">
          <form [formGroup]="productForm" (ngSubmit)="onSubmit()" class="space-y-5">
            
            <!-- Basic Info Section -->
            <div class="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 space-y-4 transition-colors">
              <h4 class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Basic Information</h4>
              
              <!-- Product Name with Async Validator Hint -->
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Product Name <span class="text-red-500">*</span></label>
                <div class="relative">
                  <input 
                    type="text" 
                    formControlName="name"
                    class="w-full px-4 py-2 bg-white dark:bg-slate-900 border rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    [ngClass]="{
                      'border-red-300 dark:border-red-500/50 focus:border-red-500': f['name'].invalid && (f['name'].dirty || f['name'].touched),
                      'border-green-300 dark:border-green-500/50 focus:border-green-500': f['name'].valid && f['name'].dirty,
                      'border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500': f['name'].untouched || (f['name'].valid && !f['name'].dirty)
                    }"
                    placeholder="E.g. Apple iPhone 15 Pro Max"
                  >
                  <!-- Async Loading indicator -->
                  <div *ngIf="f['name'].pending" class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <span class="text-[10px] text-slate-400 dark:text-slate-500">Checking...</span>
                    <div class="w-4 h-4 border-2 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
                  </div>
                </div>
                
                <!-- Error Messages -->
                <div *ngIf="f['name'].invalid && (f['name'].dirty || f['name'].touched)" class="mt-1.5 text-xs text-red-500 flex flex-col gap-1">
                  <span *ngIf="f['name'].errors?.['required']">Product name is required.</span>
                  <span *ngIf="f['name'].errors?.['minlength']">Name must be at least 3 characters.</span>
                  <span *ngIf="f['name'].errors?.['productExists']">This product name already exists in database!</span>
                </div>
                <p *ngIf="f['name'].valid && f['name'].dirty" class="mt-1.5 text-xs text-green-500 font-medium flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  Name is available!
                </p>
              </div>

              <!-- Category & Price Row -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category <span class="text-red-500">*</span></label>
                  <select 
                    formControlName="category"
                    class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all custom-select"
                  >
                    <option value="" disabled selected>Select category</option>
                    <option value="Phones">Mobile Phones</option>
                    <option value="Laptops">Laptops & PCs</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                  <div *ngIf="f['category'].invalid && f['category'].touched" class="mt-1.5 text-xs text-red-500">
                    Category is required.
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Price (VND) <span class="text-red-500">*</span></label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₫</span>
                    <input 
                      type="number" 
                      formControlName="price"
                      class="w-full pl-8 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      placeholder="0"
                    >
                  </div>
                  <div *ngIf="f['price'].invalid && f['price'].touched" class="mt-1.5 text-xs text-red-500 flex flex-col gap-1">
                    <span *ngIf="f['price'].errors?.['required']">Price is required.</span>
                    <span *ngIf="f['price'].errors?.['min']">Price must be greater than 0.</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Inventory Section -->
            <div class="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 space-y-4 transition-colors">
              <h4 class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2">Inventory Management</h4>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Initial Stock <span class="text-red-500">*</span></label>
                  <input 
                    type="number" 
                    formControlName="stock"
                    class="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    placeholder="0"
                  >
                  <div *ngIf="f['stock'].invalid && f['stock'].touched" class="mt-1.5 text-xs text-red-500">
                    <span *ngIf="f['stock'].errors?.['required']">Stock quantity is required.</span>
                    <span *ngIf="f['stock'].errors?.['min']">Stock cannot be negative.</span>
                  </div>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                  <div class="flex items-center gap-4 h-[38px]">
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="radio" formControlName="status" value="Active" class="w-4 h-4 text-blue-600 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:ring-blue-500 focus:ring-2">
                      <span class="text-sm text-slate-700 dark:text-slate-300 font-medium">Active</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="radio" formControlName="status" value="Inactive" class="w-4 h-4 text-slate-600 bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:ring-slate-500 focus:ring-2">
                      <span class="text-sm text-slate-700 dark:text-slate-300 font-medium">Inactive</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Global error if form is invalid but user tries to submit -->
            <div *ngIf="submitAttempted && productForm.invalid" class="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-red-700 text-sm animate-shake">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
              <span>Please resolve the errors highlighted above before saving.</span>
            </div>
            
          </form>
        </div>

        <!-- Footer Actions -->
        <div class="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end gap-3 rounded-b-2xl mt-auto transition-colors">
          <button 
            type="button" 
            (click)="close.emit()"
            class="px-5 py-2.5 rounded-xl font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors"
          >
            Cancel
          </button>
          <button 
            (click)="onSubmit()"
            [disabled]="productForm.pending || (productForm.invalid && submitAttempted)"
            class="px-5 py-2.5 rounded-xl font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <span *ngIf="productForm.pending">Validating...</span>
            <span *ngIf="!productForm.pending">Save Product</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
    .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
    @keyframes shake {
      10%, 90% { transform: translate3d(-1px, 0, 0); }
      20%, 80% { transform: translate3d(2px, 0, 0); }
      30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
      40%, 60% { transform: translate3d(4px, 0, 0); }
    }
  `
})
export class ProductFormComponent {
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);

  submitAttempted = false;

  // RxJS Reactive Form definition
  productForm = this.fb.group({
    name: ['',
      [Validators.required, Validators.minLength(3)], // Sync Validators
      [this.productNameValidator.bind(this)]         // Async Validators!
    ],
    category: ['', Validators.required],
    price: [null, [Validators.required, Validators.min(1000)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    status: ['Active', Validators.required]
  });

  // Convenience getter for easy template access
  get f() { return this.productForm.controls; }

  // Custom Async Validator using RxJS (simulating API check for unique product name)
  productNameValidator(control: AbstractControl): Observable<ValidationErrors | null> {
    const nameToCheck = control.value;
    // We delay by 800ms to simulate network request and show the "Checking..." spinner
    return timer(800).pipe(
      switchMap(() => this.productService.checkProductNameExists(nameToCheck)),
      map(exists => (exists ? { productExists: true } : null)),
      catchError(() => of(null))
    );
  }

  onSubmit() {
    this.submitAttempted = true;

    if (this.productForm.valid) {
      this.save.emit(this.productForm.value);
    } else {
      // Mark all fields as touched to trigger error messages
      Object.keys(this.productForm.controls).forEach(key => {
        const control = this.productForm.get(key);
        control?.markAsTouched();
      });
    }
  }
}
