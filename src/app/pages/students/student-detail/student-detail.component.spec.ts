import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Student } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { StudentDetailComponent } from './student-detail.component';

describe('StudentDetailComponent', () => {
  let component: StudentDetailComponent;
  let fixture: ComponentFixture<StudentDetailComponent>;
  let studentService: { findById: jest.Mock; delete: jest.Mock };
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
    route = { snapshot: { paramMap: convertToParamMap({ id: '1' }) } };
    studentService = {
      findById: jest.fn().mockReturnValue(of(student)),
      delete: jest.fn().mockReturnValue(of(undefined))
    };
    await TestBed.configureTestingModule({
      imports: [StudentDetailComponent],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: route },
        { provide: StudentService, useValue: studentService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(StudentDetailComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should load the student from the route id', () => {
    expect(studentService.findById).toHaveBeenCalledWith(1);
    expect(component.student).toEqual(student);
    expect(component.loading).toBe(false);
  });

  it('should delete a confirmed student and return to the list', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    component.deleteStudent();

    expect(studentService.delete).toHaveBeenCalledWith(1);
    expect(router.navigate).toHaveBeenCalledWith(['/students']);
    expect(component.deleting).toBe(false);
  });

  it('should not delete when confirmation is refused', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);

    component.deleteStudent();

    expect(studentService.delete).not.toHaveBeenCalled();
  });

  it('should display the API message when loading fails', () => {
    studentService.findById.mockReturnValue(throwError(() => ({ status: 500 })));

    component.ngOnInit();

    expect(component.errorMessage).toContain('Impossible');
    expect(component.loading).toBe(false);
  });
});
