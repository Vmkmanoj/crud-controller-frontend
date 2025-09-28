import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';

export interface AdminCredentials {
  username: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'user';
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  // Backend API URL
  private readonly API_URL = 'http://localhost:3000/api';

  // Simple admin credentials (in production, this should be handled by a proper backend)
  private readonly ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
  };

  constructor(private http: HttpClient) {
    // Check if user is already logged in (from localStorage)
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    this.isAuthenticatedSubject.next(isLoggedIn);
    
    // Load current user from localStorage
    const currentUserData = localStorage.getItem('currentUser');
    if (currentUserData) {
      this.currentUserSubject.next(JSON.parse(currentUserData));
    }
  }

  login(credentials: AdminCredentials): Observable<boolean> {
    console.log('Attempting login for:', credentials.username);
    console.log('API URL:', `${this.API_URL}/auth/login`);
    console.log('Credentials:', credentials);
    
    // Call the backend API for all users (including admin)
    console.log('Attempting backend login for:', credentials.username);
    return this.http.post<any>(`${this.API_URL}/auth/login`, credentials).pipe(
      map(response => {
        console.log('Backend login response:', response);
        console.log('Response type:', typeof response);
        console.log('Response has user:', !!response?.user);
        
        if (response && response.user) {
          console.log('User data from response:', response.user);
          const userData: User = {
            id: response.user.id,
            username: response.user.username,
            email: response.user.email,
            fullName: response.user.fullName,
            role: response.user.role,
            createdAt: response.user.createdAt
          };
          
          console.log('Processed user data:', userData);
          
          // Store login state
          localStorage.setItem('isAdminLoggedIn', 'true');
          localStorage.setItem('adminUsername', credentials.username);
          localStorage.setItem('currentUser', JSON.stringify(userData));
          this.isAuthenticatedSubject.next(true);
          this.currentUserSubject.next(userData);
          console.log('Login successful, user stored');
          return true;
        }
        console.log('Login failed - no user in response');
        return false;
      }),
      catchError(error => {
        console.error('Login error:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error details:', error.error);
        console.error('Full error object:', error);
        return of(false);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('isAdminLoggedIn');
    localStorage.removeItem('adminUsername');
    localStorage.removeItem('currentUser');
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  getCurrentUser(): string | null {
    return localStorage.getItem('adminUsername');
  }

  getCurrentUserData(): User | null {
    return this.currentUserSubject.value;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUserData();
    return user?.role === 'admin';
  }

  getCurrentUserId(): string | null {
    const user = this.getCurrentUserData();
    return user?.id || null;
  }

  register(credentials: RegisterCredentials): Observable<boolean> {
    const { username, email, password, fullName } = credentials;
    
    return this.http.post<any>(`${this.API_URL}/auth/register`, {
      username,
      email,
      password,
      fullName
    }).pipe(
      map(response => {
        console.log('Registration successful:', response);
        return true;
      }),
      catchError(error => {
        console.error('Registration error:', error);
        return of(false);
      })
    );
  }

}
