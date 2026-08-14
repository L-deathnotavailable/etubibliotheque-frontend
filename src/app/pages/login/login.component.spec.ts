import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { LoginComponent } from './login.component';
import { UserService } from '../../core/service/user.service';
import { TokenStorageService } from '../../core/service/token-storage.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let userService: { login: jest.Mock };
  let tokenStorage: {
    isAuthenticated: jest.Mock;
    saveToken: jest.Mock;
  };
  let router: Router;

  beforeEach(async () => {
    userService = { login: jest.fn() };
    tokenStorage = {
      isAuthenticated: jest.fn().mockReturnValue(false),
      saveToken: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userService },
        { provide: TokenStorageService, useValue: tokenStorage }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not call the API when the form is invalid', () => {
    component.onSubmit();

    expect(userService.login).not.toHaveBeenCalled();
  });

  it('should save the token after successful authentication', () => {
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    userService.login.mockReturnValue(of('jwt-token'));
    component.loginForm.setValue({
      login: 'john.doe',
      password: 'Password123!'
    });

    component.onSubmit();

    expect(userService.login).toHaveBeenCalledWith({
      login: 'john.doe',
      password: 'Password123!'
    });
    expect(tokenStorage.saveToken).toHaveBeenCalledWith('jwt-token');
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should display an error for invalid credentials', () => {
    userService.login.mockReturnValue(throwError(() => ({ status: 401 })));
    component.loginForm.setValue({
      login: 'john.doe',
      password: 'incorrect'
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('Login ou mot de passe incorrect.');
  });

  it('should redirect an already authenticated user', () => {
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    tokenStorage.isAuthenticated.mockReturnValue(true);

    component.ngOnInit();

    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should display an availability error for another server failure', () => {
    userService.login.mockReturnValue(throwError(() => ({ status: 500 })));
    component.loginForm.setValue({
      login: 'john.doe',
      password: 'Password123!'
    });

    component.onSubmit();

    expect(component.errorMessage).toContain('indisponible');
    expect(component.loading).toBe(false);
  });
});
