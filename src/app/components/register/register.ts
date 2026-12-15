
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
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

  registerForm = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    },
    { validators: this.passwordMatchValidator }
  );

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.statusMessage = '';
    this.isSuccess = false;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const formValue = this.registerForm.getRawValue();

    this.isLoading = true;

    this.authService.register({
      name: formValue.name!,
      email: formValue.email!,
      password: formValue.password!
    }).subscribe({

      next: (response) => {
        this.isLoading = false;
        this.isSuccess = true;

        this.statusMessage =
          response || 'Registration successful!';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: (error) => {
        this.isLoading = false;
        this.isSuccess = false;

        if (typeof error.error === 'string') {
          this.statusMessage = error.error;
        } else if (error.error?.message) {
          this.statusMessage = error.error.message;
        } else if (error.status === 0) {
          this.statusMessage =
            'Cannot connect to server. Please check your backend.';
        } else {
          this.statusMessage =
            'Registration failed. Please try again.';
        }
      }

    });
  }
}
