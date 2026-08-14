describe('Authentification', () => {
  it('creates an account and redirects to the login screen', () => {
    cy.intercept('POST', '**/api/register', request => {
      expect(request.body).to.deep.equal({
        firstName: 'John',
        lastName: 'Doe',
        login: 'john.doe',
        password: 'Password123!'
      });
      request.reply({ statusCode: 201, body: {} });
    }).as('register');

    cy.visit('/register');
    cy.get('[formControlName="firstName"]').type('John');
    cy.get('[formControlName="lastName"]').type('Doe');
    cy.get('[formControlName="login"]').type('john.doe');
    cy.get('[formControlName="password"]').type('Password123!');
    cy.contains('button', 'Register').click();

    cy.wait('@register');
    cy.location('pathname').should('equal', '/login');
    cy.contains('Connexion').should('be.visible');
  });

  it('logs in and displays the home screen', () => {
    cy.intercept('POST', '**/api/login', {
      statusCode: 200,
      body: 'jwt-token',
      headers: { 'content-type': 'text/plain' }
    }).as('login');

    cy.visit('/login');
    cy.get('[formControlName="login"]').type('john.doe');
    cy.get('[formControlName="password"]').type('Password123!');
    cy.contains('button', 'Se connecter').click();

    cy.wait('@login');
    cy.location('pathname').should('equal', '/');
    cy.contains('Bienvenue').should('be.visible');
    cy.window().its('sessionStorage').invoke('getItem', 'auth-token').should('equal', 'jwt-token');
  });

  it('shows the server error when credentials are invalid', () => {
    cy.intercept('POST', '**/api/login', {
      statusCode: 401,
      body: { message: 'Invalid credentials' }
    }).as('loginFailure');

    cy.visit('/login');
    cy.get('[formControlName="login"]').type('john.doe');
    cy.get('[formControlName="password"]').type('wrong-password');
    cy.contains('button', 'Se connecter').click();

    cy.wait('@loginFailure');
    cy.get('[role="alert"]').should('contain.text', 'incorrect');
  });

  it('redirects a visitor from a protected screen to login', () => {
    cy.visit('/students');

    cy.location('pathname').should('equal', '/login');
  });

  it('logs out from the home screen', () => {
    cy.visit('/', {
      onBeforeLoad(window) {
        window.sessionStorage.setItem('auth-token', 'jwt-token');
      }
    });

    cy.contains('button', /déconnecter/i).click();

    cy.location('pathname').should('equal', '/login');
    cy.window().its('sessionStorage').invoke('getItem', 'auth-token').should('be.null');
  });
});
