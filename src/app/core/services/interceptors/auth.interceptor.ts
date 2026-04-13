import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const isBrowser = isPlatformBrowser(platformId);

  let token: string | null = null;
  
  if (isBrowser) {
    token = sessionStorage.getItem('token') || localStorage.getItem('accessToken');
  }

  // Don't add auth to login/register endpoints
  const isAuthEndpoint = req.url.includes('/Auth/') 
                      || req.url.includes('/auth/')
                      || req.url.includes('/login') 
                      || req.url.includes('/register');

  let authReq = req;
  
  if (token && !isAuthEndpoint) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  } else if (!token && !isAuthEndpoint) {
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthEndpoint) {
        
        if (isBrowser) {
          sessionStorage.clear();
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          
          router.navigate(['/login'], { 
            queryParams: { 
              returnUrl: router.url,
              reason: 'session-expired' 
            } 
          });
        }
      } 
      return throwError(() => error);
    })
  );
};