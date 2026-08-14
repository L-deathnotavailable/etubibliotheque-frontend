import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { UserService } from '../../core/service/user.service';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let userService: { register: jest.Mock };
  let router: Router;

  beforeEach(async () => {
    userService = { register: jest.fn().mockReturnValue(of({})) };
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create an empty required form', () => {
    expect(component).toBeTruthy();
    expect(component.registerForm.invalid).toBe(true);
  });

  it('should not register an invalid form', () => {
    component.onSubmit();

    expect(component.submitted).toBe(true);
    expect(userService.register).not.toHaveBeenCalled();
  });

  it('should register a valid user and navigate to login', () => {
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    component.registerForm.setValue({
      firstName: 'John', lastName: 'Doe', login: 'john.doe', password: 'Password123!'
    });

    component.onSubmit();

    expect(userService.register).toHaveBeenCalledWith({
      firstName: 'John', lastName: 'Doe', login: 'john.doe', password: 'Password123!'
    });
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('should reset the form and submitted state', () => {
    component.submitted = true;
    component.registerForm.patchValue({ firstName: 'John' });

    component.onReset();

    expect(component.submitted).toBe(false);
    expect(component.registerForm.value.firstName).toBeNull();
  });
});
