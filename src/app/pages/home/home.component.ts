import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MaterialModule } from '../../shared/material.module';
import { TokenStorageService } from '../../core/service/token-storage.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MaterialModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);

  logout(): void {
    this.tokenStorage.clearToken();
    void this.router.navigate(['/login']);
  }
}
