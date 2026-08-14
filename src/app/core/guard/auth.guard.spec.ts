import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { TokenStorageService } from '../service/token-storage.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  let tokenStorage: { isAuthenticated: jest.Mock };
  let router: { createUrlTree: jest.Mock };

  beforeEach(() => {
    tokenStorage = { isAuthenticated: jest.fn() };
    router = { createUrlTree: jest.fn().mockReturnValue({} as UrlTree) };
    TestBed.configureTestingModule({
      providers: [
        { provide: TokenStorageService, useValue: tokenStorage },
        { provide: Router, useValue: router }
      ]
    });
  });

  it('should allow an authenticated user', () => {
    tokenStorage.isAuthenticated.mockReturnValue(true);

    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('should redirect an unauthenticated user to login', () => {
    const loginTree = {} as UrlTree;
    tokenStorage.isAuthenticated.mockReturnValue(false);
    router.createUrlTree.mockReturnValue(loginTree);

    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));

    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
    expect(result).toBe(loginTree);
  });
});
