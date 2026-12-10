import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth-service';

@Component({
  imports: [],
  selector: 'app-callback',
  styleUrl: './callback.css',
  templateUrl: './callback.html',
})
export class Callback {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  async ngOnInit() {
    await this.authService.initAuth();
    await this.router.navigate(['/']);
  }

}
