import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeService, Employee } from '../../services/employee';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-edit-employee',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-employee.html',
  styleUrls: ['./edit-employee.css']
})
export class EditEmployeeComponent implements OnInit {
  employee: Employee = { name: '', email: '', position: '' };
  id!: string;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') || '';
    const userId = this.authService.getCurrentUserId() || undefined;
    const isAdmin = this.authService.isAdmin();
    
    this.employeeService.getEmployees(undefined, userId, isAdmin).subscribe(data => {
      const emp = data.find(e => e._id === this.id);
      if (emp) this.employee = emp;
    });
  }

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

    const userId = this.authService.getCurrentUserId() || undefined;
    const isAdmin = this.authService.isAdmin();
    
    this.employeeService.updateEmployee(this.id, this.employee, userId, isAdmin).subscribe({
      next: () => {
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Error updating employee:', error);
        this.errorMessage = error.error?.message || 'Failed to update employee';
      }
    });
  }
}
