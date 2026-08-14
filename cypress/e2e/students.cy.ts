interface Student {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  createdAt: string;
  updatedAt: string;
}

const student: Student = {
  id: 1,
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane.doe@example.com',
  birthDate: '2000-01-01',
  createdAt: '2026-08-01T10:00:00',
  updatedAt: '2026-08-01T10:00:00'
};

function visitAuthenticated(path: string): void {
  cy.visit(path, {
    onBeforeLoad(window) {
      window.sessionStorage.setItem('auth-token', 'jwt-token');
    }
  });
}

function fillStudentForm(values: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>): void {
  cy.get('[formControlName="firstName"]').clear().type(values.firstName);
  cy.get('[formControlName="lastName"]').clear().type(values.lastName);
  cy.get('[formControlName="email"]').clear().type(values.email);
  cy.get('[formControlName="birthDate"]').clear().type(values.birthDate);
}

describe('Gestion des étudiants', () => {
  it('displays the student list', () => {
    cy.intercept('GET', '**/api/students', request => {
      expect(request.headers.authorization).to.equal('Bearer jwt-token');
      request.reply([student]);
    }).as('students');

    visitAuthenticated('/students');

    cy.wait('@students');
    cy.contains('Jane Doe').should('be.visible');
    cy.contains('jane.doe@example.com').should('be.visible');
  });

  it('displays a student detail screen', () => {
    cy.intercept('GET', '**/api/students/1', student).as('studentDetail');

    visitAuthenticated('/students/1');

    cy.wait('@studentDetail');
    cy.contains('Jane Doe').should('be.visible');
    cy.contains('jane.doe@example.com').should('be.visible');
  });

  it('creates a student from the form', () => {
    const createdStudent: Student = {
      ...student,
      id: 2,
      firstName: 'Sammy',
      lastName: 'Doo',
      email: 'sammy.doo@example.com'
    };
    cy.intercept('POST', '**/api/students', request => {
      expect(request.body).to.deep.equal({
        firstName: 'Sammy',
        lastName: 'Doo',
        email: 'sammy.doo@example.com',
        birthDate: '2000-02-20'
      });
      request.reply({ statusCode: 201, body: createdStudent });
    }).as('createStudent');
    cy.intercept('GET', '**/api/students/2', createdStudent).as('createdStudent');

    visitAuthenticated('/students/new');
    fillStudentForm({
      firstName: 'Sammy',
      lastName: 'Doo',
      email: 'sammy.doo@example.com',
      birthDate: '2000-02-20'
    });
    cy.contains('button', 'Enregistrer').click();

    cy.wait('@createStudent');
    cy.wait('@createdStudent');
    cy.location('pathname').should('equal', '/students/2');
    cy.contains('Sammy Doo').should('be.visible');
  });

  it('loads and updates a student', () => {
    let currentStudent = { ...student };
    cy.intercept('GET', '**/api/students/1', request => request.reply(currentStudent)).as('student');
    cy.intercept('PUT', '**/api/students/1', request => {
      currentStudent = { ...currentStudent, ...request.body, updatedAt: '2026-08-14T12:00:00' };
      request.reply(currentStudent);
    }).as('updateStudent');

    visitAuthenticated('/students/1/edit');
    cy.wait('@student');
    cy.get('[formControlName="lastName"]').should('have.value', 'Doe');
    cy.get('[formControlName="lastName"]').clear().type('Smith');
    cy.contains('button', 'Enregistrer').click();

    cy.wait('@updateStudent');
    cy.location('pathname').should('equal', '/students/1');
    cy.contains('Jane Smith').should('be.visible');
  });

  it('deletes a student after confirmation', () => {
    let students = [student];
    cy.intercept('GET', '**/api/students/1', student).as('studentDetail');
    cy.intercept('GET', '**/api/students', request => request.reply(students)).as('students');
    cy.intercept('DELETE', '**/api/students/1', request => {
      students = [];
      request.reply({ statusCode: 204 });
    }).as('deleteStudent');
    cy.on('window:confirm', () => true);

    visitAuthenticated('/students/1');
    cy.wait('@studentDetail');
    cy.contains('button', 'Supprimer').click();

    cy.wait('@deleteStudent');
    cy.wait('@students');
    cy.location('pathname').should('equal', '/students');
    cy.contains(/Aucun .*tudiant/i).should('be.visible');
  });

  it('displays a mocked API error on the list screen', () => {
    cy.intercept('GET', '**/api/students', {
      statusCode: 500,
      body: { message: 'Erreur simulée de chargement' }
    }).as('studentsFailure');

    visitAuthenticated('/students');

    cy.wait('@studentsFailure');
    cy.get('[role="alert"]').should('contain.text', 'Erreur simulée');
  });
});
