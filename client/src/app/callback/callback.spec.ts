import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { Callback } from './callback';
import { AuthService } from '../services/auth-service';

describe('Callback', () => {
  let fixture: ComponentFixture<Callback>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Callback],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { initAuth: vi.fn(() => Promise.resolve()) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Callback);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('initializes authentication and redirects', async () => {
    const auth = TestBed.inject(AuthService) as unknown as { initAuth: ReturnType<typeof vi.fn> };
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    await fixture.componentInstance.ngOnInit();

    expect(auth.initAuth).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/']);
  });
});
