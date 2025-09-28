import { Routes } from '@angular/router';
import { EmployeeListComponent } from './components/employee-list/employee-list';
import { AddEmployeeComponent } from './components/add-employee/add-employee';
import { EditEmployeeComponent } from './components/edit-employee/edit-employee';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { AdminUsersComponent } from './components/admin-users/admin-users.component';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: '', 
    component: EmployeeListComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'add', 
    component: AddEmployeeComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'edit/:id', 
    component: EditEmployeeComponent,
    canActivate: [AuthGuard],
    data: { renderMode: 'client' }
  },
  { 
    path: 'admin/users', 
    component: AdminUsersComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];

console.log(routes);
