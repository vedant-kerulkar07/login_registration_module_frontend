
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  showPassword = false;
  statusMessage = '';
  isLoading = false;
  isSuccess = false;

  private fb = inject(FormBuilder);
  private authService = inject(Auth);
  private router = inject(Router);

  // Registration Form
  registerForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    },
    {
      validators: this.passwordMatchValidator
    }
  );

  // Confirm Password Validation
  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  // Show / Hide Password
  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  // Registration Function
  onSubmit(): void {

    this.statusMessage = '';
    this.isSuccess = false;

    // Check Form Validation
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const formValue = this.registerForm.getRawValue();

    this.isLoading = true;

    // Call Backend Registration API
    this.authService.register({
      name: formValue.name!,
      email: formValue.email!,
      password: formValue.password!
    })
    .pipe(
      finalize(() => {
        this.isLoading = false;
      })
    )
    .subscribe({

      // Successful Registration
      next: (response) => {

        this.isSuccess = true;

        this.statusMessage =
          response || 'Registration successful!';

        // Redirect to Login Page
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);

      },

      // Registration Error
      error: (error) => {

        this.isSuccess = false;

        if (typeof error.error === 'string') {

          this.statusMessage = error.error;

        } else if (error.error?.message) {

          this.statusMessage = error.error.message;

        } else if (error.status === 0) {

          this.statusMessage =
            'Cannot connect to server. Please check your backend.';

        } else if (error.status === 403) {

          this.statusMessage =
            'Security verification failed. Please refresh and try again.';

        } else {

          this.statusMessage =
            'Registration failed. Please try again.';

        }

      }

    });

  }

}
