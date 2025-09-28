import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService, Employee } from '../../services/employee';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-add-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-employee.html',
  styleUrls: ['./add-employee.css']
})
export class AddEmployeeComponent {
  employee: Employee = { name: '', email: '', position: '' };
  errorMessage: string = '';

  constructor(
    private employeeService: EmployeeService, 
    private router: Router,
    private authService: AuthService
  ) {}

  onSubmit() {
    // Validate form data
    if (!this.employee.name?.trim()) {
      this.errorMessage = 'Name is required';
      return;
    }
    if (!this.employee.email?.trim()) {
      this.errorMessage = 'Email is required';
      return;
    }
    if (!this.employee.position?.trim()) {
      this.errorMessage = 'Position is required';
      return;
    }

    // Clear any previous error
    this.errorMessage = '';

    // Send data to backend
    const userId = this.authService.getCurrentUserId() || undefined;
    this.employeeService.addEmployee(this.employee, userId).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error adding employee:', error);
        this.errorMessage = error.error?.message || 'Failed to add employee';
      }
    });
  }
}
