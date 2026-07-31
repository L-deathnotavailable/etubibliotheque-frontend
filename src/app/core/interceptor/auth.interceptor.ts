import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { TokenStorageService } from '../service/token-storage.service';

const publicEndpoints = ['/api/login', '/api/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(TokenStorageService).getToken();
  const isPublicEndpoint = publicEndpoints.some(endpoint =>
    request.url.endsWith(endpoint)
  );

  if (!token || isPublicEndpoint) {
    return next(request);
  }

  return next(request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  }));
};
