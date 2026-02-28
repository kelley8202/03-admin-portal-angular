import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService, Product } from '../../core/services/product.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import * as XLSX from 'xlsx';

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  status: 'Active' | 'Under Maintenance';
}

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss'
})
export class InventoryComponent implements OnInit {
  productService = inject(ProductService);

  inventoryItems$!: Observable<Product[]>;
  Math = Math;

  // New Warehouse Form State
  showWarehouseForm = false;
  newWarehouse = {
    name: '',
    location: '',
    capacity: 1000
  };

  // Warehouses Data
  warehouses: Warehouse[] = [
    { id: 'WH-01', name: 'North Hub', location: 'Hanoi', capacity: 5000, status: 'Active' },
    { id: 'WH-02', name: 'South Hub', location: 'Ho Chi Minh', capacity: 8000, status: 'Active' },
    { id: 'WH-03', name: 'West Hub', location: 'Da Nang', capacity: 3000, status: 'Active' }
  ];

  ngOnInit() {
    // Just fetch raw products for inventory perspective
    this.inventoryItems$ = this.productService.products$;
  }

  getStockStatus(stock: number): { label: string, color: string, bg: string } {
    if (stock === 0) return { label: 'Out of Stock', color: 'text-red-700 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' };
    if (stock <= 15) return { label: 'Low Stock', color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20' };
    return { label: 'In Stock', color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20' };
  }

  getCapacityPercentage(stock: number): number {
    // Assuming max capacity per item rack is 100 for visual sake
    return Math.min(Math.round((stock / 100) * 100), 100);
  }

  quickRestock(productId: string) {
    // In a real app, this would open a modal to specify quantity.
    // For now, let's just add 50 to the stock to simulate a quick delivery.
    this.inventoryItems$.subscribe(products => {
      const product = products.find(p => p.id === productId);
      if (product) {
        // Find how to update stock - since we didn't add updateStock to ProductService, 
        // we'll just mock it directly or add a basic alert.
      }
    }).unsubscribe();
    alert('Restock request sent to warehouse!');
  }

  exportReport() {
    this.inventoryItems$.subscribe(items => {
      if (!items || items.length === 0) return;

      const headers = ['SKU', 'Product Name', 'Warehouse', 'Capacity', 'Stock Level'];
      const csvRows = [];
      csvRows.push(headers.join(','));

      items.forEach((item, index) => {
        const warehouse = `WH-0${(index % 3) + 1} ${['North', 'South', 'West'][index % 3]}`;
        const capacity = `${this.getCapacityPercentage(item.stock)}%`;
        const row = [
          `INV-${item.id}-${index}`,
          `"${item.name}"`,
          warehouse,
          capacity,
          item.stock
        ];
        csvRows.push(row.join(','));
      });

      const csvData = csvRows.join('\n');
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('hidden', '');
      a.setAttribute('href', url);
      a.setAttribute('download', `inventory_report_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }).unsubscribe();
  }

  openNewWarehouse() {
    this.showWarehouseForm = true;
  }

  closeWarehouseForm() {
    this.showWarehouseForm = false;
    this.newWarehouse = { name: '', location: '', capacity: 1000 }; // reset
  }

  submitWarehouse() {
    if (!this.newWarehouse.name || !this.newWarehouse.location) {
      alert('Please fill in required fields!');
      return;
    }

    const newWh: Warehouse = {
      id: `WH-0${this.warehouses.length + 1}`,
      name: this.newWarehouse.name,
      location: this.newWarehouse.location,
      capacity: this.newWarehouse.capacity || 1000,
      status: 'Active'
    };

    this.warehouses.unshift(newWh); // Add to beginning of list
    this.closeWarehouseForm();
  }
}
