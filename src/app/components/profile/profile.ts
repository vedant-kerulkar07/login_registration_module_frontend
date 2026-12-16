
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
  email = '';
  isLoading = false;
  errorMessage = '';

  private authService = inject(Auth);
  private router = inject(Router);

  ngOnInit(): void {
    this.loadProfile();
  }

  // Load Profile
  loadProfile(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.getProfile().subscribe({

      next: (response) => {

        this.profileMessage = response.message;
        this.email = response.email;

        this.isLoading = false;

      },

      error: (error) => {

        this.isLoading = false;

        console.error('Profile API Error:', error);

        if (error.status === 0) {

          this.errorMessage =
            'Cannot connect to backend server. Please try again later.';

        } else if (
          error.status === 401 ||
          error.status === 403
        ) {

          this.router.navigate(['/login']);

        } else {

          this.errorMessage =
            'Unable to load your profile. Please try again.';

        }

      }

    });

  }

  // Logout
  logout(): void {

    this.authService.logout().subscribe({

      next: () => {
        this.router.navigate(['/login']);
      },

      error: (error) => {

        console.error('Logout Error:', error);

        this.errorMessage =
          'Unable to logout from the server. Please try again.';

      }

    });

  }

}
