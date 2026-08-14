import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from '../service/token-storage.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let httpTesting: HttpTestingController;
  let tokenStorage: { getToken: jest.Mock };

  beforeEach(() => {
    tokenStorage = { getToken: jest.fn().mockReturnValue('jwt-token') };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: TokenStorageService, useValue: tokenStorage }
      ]
    });
    httpClient = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should add the bearer token to a protected request', () => {
    httpClient.get('/api/students').subscribe();

    const request = httpTesting.expectOne('/api/students');
    expect(request.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    request.flush([]);
  });

  it('should not add the token to a public request', () => {
    httpClient.post('/api/login', {}).subscribe();

    const request = httpTesting.expectOne('/api/login');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush('jwt-token');
  });

  it('should forward a protected request unchanged when no token exists', () => {
    tokenStorage.getToken.mockReturnValue(null);
    httpClient.get('/api/students').subscribe();

    const request = httpTesting.expectOne('/api/students');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush([]);
  });
});
