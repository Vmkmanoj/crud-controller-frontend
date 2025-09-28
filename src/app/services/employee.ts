import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Employee {
  _id?: string;
  name: string;
  email: string;
  position: string;
  address?: string;
  city?: string;
  country?: string;
  user_id?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'https://crud-controller-backend.vercel.app/api/employees';

  constructor(private http: HttpClient) {}

  getEmployees(searchTerm?: string, userId?: string, isAdmin?: boolean): Observable<Employee[]> {
    let url = this.apiUrl;
    const params = new URLSearchParams();
    
    if (searchTerm) {
      params.append('search', searchTerm);
    }
    if (userId) {
      params.append('user_id', userId);
    }
    if (isAdmin) {
      params.append('is_admin', 'true');
    }
    
    if (params.toString()) {
      url += '?' + params.toString();
    }
    
    return this.http.get<Employee[]>(url);
  }

  addEmployee(employee: Employee, userId?: string): Observable<Employee> {
    const url = userId ? `${this.apiUrl}/?user_id=${userId}` : `${this.apiUrl}/`;
    return this.http.post<Employee>(url, employee);
  }

  updateEmployee(id: string, employee: Employee, userId?: string, isAdmin?: boolean): Observable<Employee> {
    let url = `${this.apiUrl}/${id}`;
    const params = new URLSearchParams();
    
    if (userId) {
      params.append('user_id', userId);
    }
    if (isAdmin) {
      params.append('is_admin', 'true');
    }
    
    if (params.toString()) {
      url += '?' + params.toString();
    }
    
    return this.http.put<Employee>(url, employee);
  }

  deleteEmployee(id: string, userId?: string, isAdmin?: boolean): Observable<any> {
    let url = `${this.apiUrl}/${id}`;
    const params = new URLSearchParams();
    
    if (userId) {
      params.append('user_id', userId);
    }
    if (isAdmin) {
      params.append('is_admin', 'true');
    }
    
    if (params.toString()) {
      url += '?' + params.toString();
    }
    
    return this.http.delete<any>(url);
  }
}
