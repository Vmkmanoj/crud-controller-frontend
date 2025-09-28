import { Component } from '@angular/core';
import { EmployeeService, Employee } from '../../services/employee';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.css']
})
export class AddEmployeeComponent {
  employee: Employee = { name: '', email: '', position: '' };

  constructor(private employeeService: EmployeeService, private router: Router) {}

  onSubmit() {
    this.employeeService.addEmployee(this.employee).subscribe(() => {
      this.router.navigate(['/']);
    });
  }
}
