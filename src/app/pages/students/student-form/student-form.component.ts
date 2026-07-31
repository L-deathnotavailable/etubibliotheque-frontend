import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { StudentRequest } from '../../../core/models/Student';
import { StudentService } from '../../../core/service/student.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.util';
import { MaterialModule } from '../../../shared/material.module';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterLink],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.css'
})
export class StudentFormComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  studentForm: FormGroup = new FormGroup({});
  studentId: number | null = null;
  loading = false;
  saving = false;
  submitted = false;
  errorMessage = '';

  get editing(): boolean {
    return this.studentId !== null;
  }

  get form() {
    return this.studentForm.controls;
  }

  ngOnInit(): void {
    this.studentForm = this.formBuilder.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      birthDate: ['', Validators.required]
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const id = Number(idParam);
      if (!Number.isInteger(id) || id <= 0) {
        this.errorMessage = 'Identifiant étudiant invalide.';
        return;
      }
      this.studentId = id;
      this.loadStudent(id);
    }
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    if (this.studentForm.invalid || this.saving || this.loading) {
      return;
    }

    const request = this.studentForm.getRawValue() as StudentRequest;
    this.saving = true;
    const operation = this.studentId === null
      ? this.studentService.create(request)
      : this.studentService.update(this.studentId, request);

    operation.pipe(
      finalize(() => this.saving = false),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: student => void this.router.navigate(['/students', student.id]),
      error: error => this.errorMessage = getApiErrorMessage(
        error,
        'Impossible d’enregistrer cet étudiant.'
      )
    });
  }

  private loadStudent(id: number): void {
    this.loading = true;
    this.studentService.findById(id)
      .pipe(
        finalize(() => this.loading = false),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: student => this.studentForm.patchValue({
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          birthDate: student.birthDate
        }),
        error: error => this.errorMessage = getApiErrorMessage(
          error,
          'Impossible de charger cet étudiant.'
        )
      });
  }
}
