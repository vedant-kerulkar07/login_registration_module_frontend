
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  showPassword = false;
  statusMessage = '';
  isLoading = false;
  isSuccess = false;

  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private router = inject(Router);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  // Show / Hide Password
  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  // Login Function
  onSubmit(): void {

    this.statusMessage = '';
    this.isSuccess = false;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const formValue = this.loginForm.getRawValue();

    this.isLoading = true;

    this.authService.login({
      email: formValue.email!,
      password: formValue.password!
    }).subscribe({

      // Successful Login
      next: (response) => {

        this.isLoading = false;
        this.isSuccess = true;

        // JWT is automatically stored in the HttpOnly cookie.
        // Do not save it in localStorage.

        this.statusMessage =
          response.message || 'Login successful!';

        // Navigate to Profile Page
        setTimeout(() => {
          this.router.navigate(['/profile']);
        }, 1000);

      },

      // Login Error
      error: (error) => {

        this.isLoading = false;
        this.isSuccess = false;

        if (error.status === 0) {

          this.statusMessage =
            'Cannot connect to server. Please check your backend.';

        } else if (error.error?.message) {

          this.statusMessage = error.error.message;

        } else if (typeof error.error === 'string') {

          this.statusMessage = error.error;

        } else if (error.status === 403) {

          this.statusMessage =
            'Security verification failed. Please refresh and try again.';

        } else {

          this.statusMessage =
            'Invalid email or password. Please try again.';

        }

      }

    });

  }
}
