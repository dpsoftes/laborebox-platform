import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MCP_SERVER_URL } from '../config/test-profiles';
import { TestSessionService } from '../services/test-session.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(TestSessionService);
  const token = session.accessToken();

  let headers = req.headers.set('Accept', 'application/json');

  const isMcpRequest = req.url.startsWith(MCP_SERVER_URL);
  if (token && !isMcpRequest && !req.url.endsWith('/api/auth/login')) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  return next(req.clone({ headers }));
};
