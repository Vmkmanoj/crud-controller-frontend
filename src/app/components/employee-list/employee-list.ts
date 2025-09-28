import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { EmployeeService, Employee } from '../../services/employee';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './employee-list.html',
  styleUrls: ['./employee-list.css']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  searchTerm: string = '';
  showDeleteConfirm: boolean = false;
  employeeToDelete: { id: string; name: string } | null = null;
  showEmployeeModal: boolean = false;
  selectedEmployee: Employee | null = null;

  constructor(
    private employeeService: EmployeeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees() {
    const userId = this.authService.getCurrentUserId() || undefined;
    const isAdmin = this.authService.isAdmin();
    
    this.employeeService.getEmployees(this.searchTerm, userId, isAdmin).subscribe(data => {
      this.employees = data;
    });
  }

  onSearchChange() {
    this.loadEmployees();
  }

  clearSearch() {
    this.searchTerm = '';
    this.loadEmployees();
  }

  deleteEmployee(id: string, name: string) {
    // Show confirmation dialog
    this.employeeToDelete = { id, name };
    this.showDeleteConfirm = true;
  }

  confirmDelete() {
    if (this.employeeToDelete) {
      const userId = this.authService.getCurrentUserId() || undefined;
      const isAdmin = this.authService.isAdmin();
      
      this.employeeService.deleteEmployee(this.employeeToDelete.id, userId, isAdmin).subscribe(() => {
        this.loadEmployees();
        this.cancelDelete();
      });
    }
  }

  cancelDelete() {
    this.showDeleteConfirm = false;
    this.employeeToDelete = null;
  }

  showEmployeeDetails(employee: Employee) {
    this.selectedEmployee = employee;
    this.showEmployeeModal = true;
  }

  closeEmployeeModal() {
    this.showEmployeeModal = false;
    this.selectedEmployee = null;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getCurrentUser(): string | null {
    return this.authService.getCurrentUser();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  getCurrentUserData() {
    return this.authService.getCurrentUserData();
  }
}
