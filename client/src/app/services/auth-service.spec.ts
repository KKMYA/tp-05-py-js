import { TestBed } from '@angular/core/testing';
import { OAuthService } from 'angular-oauth2-oidc';

import { AuthService } from './auth-service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{
        provide: OAuthService,
        useValue: {
          configure: vi.fn(),
          tryLoginCodeFlow: vi.fn(() => Promise.resolve()),
          hasValidAccessToken: vi.fn(() => false),
          getAccessToken: vi.fn(() => null),
          initCodeFlow: vi.fn(),
          logOut: vi.fn(),
        },
      }],
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('starts unauthenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.accessToken()).toBeNull();
  });
});
