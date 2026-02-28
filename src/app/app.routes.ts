import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProductsComponent } from './features/products/products.component';
import { OrdersComponent } from './features/orders/orders.component';
import { VouchersComponent } from './features/vouchers/vouchers.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

import { UsersComponent } from './features/users/users.component';
import { InventoryComponent } from './features/inventory/inventory.component';
import { MessagesComponent } from './features/messages/messages.component';
import { SettingsComponent } from './features/settings/settings.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    {
        path: 'admin',
        component: AdminLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'dashboard', component: DashboardComponent },
            {
                path: 'products',
                component: ProductsComponent,
                canActivate: [roleGuard],
                data: { roles: ['Admin', 'Editor'] }
            },
            {
                path: 'orders',
                component: OrdersComponent,
                canActivate: [roleGuard],
                data: { roles: ['Admin', 'Editor'] }
            },
            {
                path: 'vouchers',
                component: VouchersComponent
            },
            {
                path: 'messages',
                component: MessagesComponent
            },
            {
                path: 'settings',
                component: SettingsComponent
            },
            {
                path: 'users',
                component: UsersComponent,
                canActivate: [roleGuard],
                data: { roles: ['Admin'] }
            },
            {
                path: 'inventory',
                component: InventoryComponent,
                canActivate: [roleGuard],
                data: { roles: ['Admin'] }
            },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    },
    { path: '', redirectTo: 'admin/dashboard', pathMatch: 'full' },
    { path: '**', redirectTo: 'login' }
];
