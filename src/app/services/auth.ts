
import { Injectable } from '@angular/core';
import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';

import {
  RegisterRequest,
  LoginRequest,
  LoginResponse,
  ProfileResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  private apiUrl = 'http://localhost:8080/api/auth';
  private userApiUrl = 'http://localhost:8080/api/user';

  constructor(private http: HttpClient) {}

  // Get CSRF token before making POST requests
  private getCsrfToken(): Observable<{ token: string }> {
    return this.http.get<{ token: string }>(
      `${this.apiUrl}/csrf`,
      { withCredentials: true }
    );
  }

  // Create headers containing the CSRF token
  private getCsrfHeaders(token: string): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': token
    });
  }

  // Registration API
  register(data: RegisterRequest): Observable<string> {

    return this.getCsrfToken().pipe(
      switchMap(csrf => {

        return this.http.post(
          `${this.apiUrl}/register`,
          data,
          {
            headers: this.getCsrfHeaders(csrf.token),
            responseType: 'text',
            withCredentials: true
          }
        );

      })
    );
  }

  // Login API
  login(data: LoginRequest): Observable<LoginResponse> {

    return this.getCsrfToken().pipe(
      switchMap(csrf => {

        return this.http.post<LoginResponse>(
          `${this.apiUrl}/login`,
          data,
          {
            headers: this.getCsrfHeaders(csrf.token),
            withCredentials: true
          }
        );

      })
    );
  }

  // Check authentication by calling the protected profile API
  isLoggedIn(): Observable<boolean> {

    return this.getProfile().pipe(
      switchMap(() => {
        return new Observable<boolean>(subscriber => {
          subscriber.next(true);
          subscriber.complete();
        });
      })
    );
  }

  // Protected Profile API
  getProfile(): Observable<ProfileResponse> {

    return this.http.get<ProfileResponse>(
      `${this.userApiUrl}/profile`,
      { withCredentials: true }
    );
  }

  // Logout API - backend clears the HttpOnly JWT cookie
  logout(): Observable<{ message: string }> {

    return this.getCsrfToken().pipe(
      switchMap(csrf => {

        return this.http.post<{ message: string }>(
          `${this.apiUrl}/logout`,
          {},
          {
            headers: this.getCsrfHeaders(csrf.token),
            withCredentials: true
          }
        );

      })
    );
  }
}
