import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { UserService } from '../../core/service/user.service';
import { TokenStorageService } from '../../core/service/token-storage.service';
import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  loginForm: FormGroup = new FormGroup({});
  submitted = false;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    if (this.tokenStorage.isAuthenticated()) {
      void this.router.navigate(['/']);
      return;
    }

    this.loginForm = this.formBuilder.group({
      login: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  get form() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.userService.login(this.loginForm.getRawValue())
      .pipe(
        finalize(() => this.loading = false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: token => {
          this.tokenStorage.saveToken(token);
          void this.router.navigate(['/']);
        },
        error: error => {
          this.errorMessage = error.status === 401
            ? 'Login ou mot de passe incorrect.'
            : 'Le service est indisponible. Veuillez réessayer.';
        }
      });
  }
}
