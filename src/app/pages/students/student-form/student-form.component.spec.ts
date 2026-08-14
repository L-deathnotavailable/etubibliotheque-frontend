import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { StudentFormComponent } from './student-form.component';

describe('StudentFormComponent', () => {
  let component: StudentFormComponent;
  let fixture: ComponentFixture<StudentFormComponent>;
  let studentService: { create: jest.Mock; update: jest.Mock; findById: jest.Mock };
  let router: Router;
  let route: { snapshot: { paramMap: ReturnType<typeof convertToParamMap> } };

  const student: Student = {
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@example.com',
    birthDate: '2000-01-01',
    createdAt: '2026-08-01T10:00:00',
    updatedAt: '2026-08-01T10:00:00'
  };

  beforeEach(async () => {
    route = { snapshot: { paramMap: convertToParamMap({}) } };
    studentService = {
      create: jest.fn().mockReturnValue(of(student)),
      update: jest.fn().mockReturnValue(of(student)),
      findById: jest.fn().mockReturnValue(of(student))
    };
    await TestBed.configureTestingModule({
      imports: [StudentFormComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: route },
        { provide: StudentService, useValue: studentService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should initialize an empty creation form', () => {
    expect(component.editing).toBe(false);
    expect(component.studentForm.invalid).toBe(true);
  });

  it('should not save an invalid form', () => {
    component.onSubmit();

    expect(component.submitted).toBe(true);
    expect(studentService.create).not.toHaveBeenCalled();
  });

  it('should create a student and navigate to its detail', () => {
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    component.studentForm.setValue({
      firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@example.com', birthDate: '2000-01-01'
    });

    component.onSubmit();

    expect(studentService.create).toHaveBeenCalledWith({
      firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@example.com', birthDate: '2000-01-01'
    });
    expect(router.navigate).toHaveBeenCalledWith(['/students', 1]);
    expect(component.saving).toBe(false);
  });

  it('should load and update an existing student', () => {
    route.snapshot.paramMap = convertToParamMap({ id: '1' });
    component.ngOnInit();
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    component.studentForm.patchValue({ lastName: 'Smith' });

    component.onSubmit();

    expect(studentService.findById).toHaveBeenCalledWith(1);
    expect(component.editing).toBe(true);
    expect(studentService.update).toHaveBeenCalledWith(1, expect.objectContaining({ lastName: 'Smith' }));
  });

  it('should display an error when creation fails', () => {
    studentService.create.mockReturnValue(throwError(() => ({ status: 500 })));
    component.studentForm.setValue({
      firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@example.com', birthDate: '2000-01-01'
    });

    component.onSubmit();

    expect(component.errorMessage).toContain('Impossible');
    expect(component.saving).toBe(false);
  });
});
