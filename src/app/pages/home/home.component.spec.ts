import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TokenStorageService } from '../../core/service/token-storage.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;
  let tokenStorage: { clearToken: jest.Mock };
  let router: Router;

  beforeEach(async () => {
    tokenStorage = { clearToken: jest.fn() };
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        { provide: TokenStorageService, useValue: tokenStorage }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should clear the token and navigate to login on logout', () => {
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.logout();

    expect(tokenStorage.clearToken).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
