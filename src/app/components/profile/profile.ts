
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  profileMessage = '';
  isLoading = true;
  errorMessage = '';

  private authService = inject(Auth);
  private router = inject(Router);

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    const token = localStorage.getItem('token');

    if (!token) {
      this.router.navigate(['/login']);
      return;
    }

    this.authService.getProfile().subscribe({

      next: (response) => {
        this.profileMessage = response;
        this.isLoading = false;
      },

      error: (error) => {
        this.isLoading = false;

        if (error.status === 401 || error.status === 403) {
          this.errorMessage = 'Your session has expired. Please login again.';
          localStorage.removeItem('token');

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 1500);

        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to server. Please check your backend.';
        } else {
          this.errorMessage = 'Unable to load your profile.';
        }
      }

    });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}
