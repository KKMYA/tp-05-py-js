import { HttpClient } from '@angular/common/http';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { AuthService } from '../services/auth-service';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private authService: AuthService = inject(AuthService);

  username: string = '';
  password: string = '';
  message: WritableSignal<string> = signal('');
  isAuthenticated = signal<boolean>(false);

  ngOnInit() {
    this.isAuthenticated.set(this.authService.isAuthenticated());
  }

  login() {
    this.authService.login();
    this.isAuthenticated.set(this.authService.isAuthenticated());
    /*console.log(this.username, this.password)
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
        this.message.set('Connexion réussie');
        this.authService.isLogged = true;
      },
      error: () => this.message.set('Identifiants incorrects'),
    });*/
  }

  logout() {
    this.authService.logout();
    this.message.set('Déconnexion ...');
    this.isAuthenticated.set(this.authService.isAuthenticated());
  }
}
