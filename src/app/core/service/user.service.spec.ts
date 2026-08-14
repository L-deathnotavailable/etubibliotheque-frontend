import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Login } from '../models/Login';
import { Register } from '../models/Register';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('should register a user through the API', () => {
    const user: Register = {
      firstName: 'John', lastName: 'Doe', login: 'john.doe', password: 'Password123!'
    };

    service.register(user).subscribe(response => expect(response).toEqual({}));

    const request = httpTesting.expectOne('/api/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(user);
    request.flush({});
  });

  it('should authenticate a user and request a text token', () => {
    const credentials: Login = { login: 'john.doe', password: 'Password123!' };

    service.login(credentials).subscribe(token => expect(token).toBe('jwt-token'));

    const request = httpTesting.expectOne('/api/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(credentials);
    expect(request.request.responseType).toBe('text');
    request.flush('jwt-token');
  });
});
