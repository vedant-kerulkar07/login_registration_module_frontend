
import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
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
  isLoggingOut = false;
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

    this.authService.getProfile()
      .pipe(
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe({

        // Successful Profile Response
        next: (response) => {

          this.profileMessage = response.message;
          this.email = response.email;

        },

        // Profile API Error
        error: (error) => {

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

    if (this.isLoggingOut) {
      return;
    }

    this.isLoggingOut = true;
    this.errorMessage = '';

    this.authService.logout()
      .pipe(
        finalize(() => {
          this.isLoggingOut = false;
        })
      )
      .subscribe({

        // Successful Logout
        next: () => {
          this.router.navigate(['/login']);
        },

        // Logout Error
        error: (error) => {

          console.error('Logout Error:', error);

          this.errorMessage =
            'Unable to logout from the server. Please try again.';

        }

      });

  }

}
