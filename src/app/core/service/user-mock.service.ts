import {Register} from '../models/Register';
import {Observable, of} from 'rxjs';
import { Login } from '../models/Login';


export class UserMockService {

  register(user: Register): Observable<Object> {
    return of();
  }

  login(credentials: Login): Observable<string> {
    return of('jwt-token');
  }
}
