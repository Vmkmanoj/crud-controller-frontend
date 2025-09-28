import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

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

  // Simple admin credentials (in production, this should be handled by a proper backend)
  private readonly ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
  };

  // Store registered users (in production, this should be in a database)
  private registeredUsers: any[] = [];

  constructor() {
    // Check if user is already logged in (from localStorage)
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true';
    this.isAuthenticatedSubject.next(isLoggedIn);
    
    // Load current user from localStorage
    const currentUserData = localStorage.getItem('currentUser');
    if (currentUserData) {
      this.currentUserSubject.next(JSON.parse(currentUserData));
    }
    
    // Load registered users from localStorage
    const storedUsers = localStorage.getItem('registeredUsers');
    if (storedUsers) {
      this.registeredUsers = JSON.parse(storedUsers);
    }
  }

  login(credentials: AdminCredentials): Observable<boolean> {
    return new Observable(observer => {
      // Simulate API call delay
      setTimeout(() => {
        const isValid = this.validateCredentials(credentials);
        
        if (isValid) {
          // Get user data
          let userData: User;
          
          if (credentials.username === this.ADMIN_CREDENTIALS.username) {
            // Default admin user
            userData = {
              id: 'admin',
              username: 'admin',
              email: 'admin@company.com',
              fullName: 'System Administrator',
              role: 'admin',
              createdAt: new Date().toISOString()
            };
          } else {
            // Registered user
            const user = this.registeredUsers.find(u => u.username === credentials.username);
            userData = {
              id: user.id,
              username: user.username,
              email: user.email,
              fullName: user.fullName,
              role: 'user',
              createdAt: user.createdAt
            };
          }
          
          // Store login state
          localStorage.setItem('isAdminLoggedIn', 'true');
          localStorage.setItem('adminUsername', credentials.username);
          localStorage.setItem('currentUser', JSON.stringify(userData));
          this.isAuthenticatedSubject.next(true);
          this.currentUserSubject.next(userData);
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 1000); // 1 second delay to simulate network request
    });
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
    return new Observable(observer => {
      // Simulate API call delay
      setTimeout(() => {
        const isValid = this.validateRegistration(credentials);
        
        if (isValid) {
          // Store the new user
          const newUser = {
            id: Date.now().toString(),
            username: credentials.username,
            email: credentials.email,
            fullName: credentials.fullName,
            password: credentials.password, // In production, this should be hashed
            role: 'user', // All registered users are regular users
            createdAt: new Date().toISOString()
          };
          
          this.registeredUsers.push(newUser);
          localStorage.setItem('registeredUsers', JSON.stringify(this.registeredUsers));
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
      }, 1000); // 1 second delay to simulate network request
    });
  }

  private validateCredentials(credentials: AdminCredentials): boolean {
    // Check default admin credentials
    if (credentials.username === this.ADMIN_CREDENTIALS.username &&
        credentials.password === this.ADMIN_CREDENTIALS.password) {
      return true;
    }
    
    // Check registered users
    const user = this.registeredUsers.find(u => 
      u.username === credentials.username && u.password === credentials.password
    );
    
    return !!user;
  }

  private validateRegistration(credentials: RegisterCredentials): boolean {
    // Check if username already exists
    const usernameExists = this.registeredUsers.some(u => u.username === credentials.username) ||
                          credentials.username === this.ADMIN_CREDENTIALS.username;
    
    // Check if email already exists
    const emailExists = this.registeredUsers.some(u => u.email === credentials.email);
    
    return !usernameExists && !emailExists;
  }
}
