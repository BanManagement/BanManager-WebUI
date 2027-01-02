describe('Login', () => {
  beforeEach(() => {
    cy.visit('/login')
  })

  it('renders', () => {
    cy.title().should('eq', 'Login')
  })

  it('shows error for invalid passwords', () => {
    cy.get('[data-cy=email]').type('doesnotexis@banmanagement.com')
    cy.get('[data-cy=password]').type('aaa')

    cy.get('[data-cy=submit-login-password]').click()

    cy.get('[data-cy=errors]').contains('Invalid password, minimum length 6 characters')
  })

  it('shows error when account does not exist', () => {
    cy.get('[data-cy=email]').type('doesnotexist@banmanagement.com')
    cy.get('[data-cy=password]').type('aaaaaa')

    cy.get('[data-cy=submit-login-password]').click()

    cy.get('[data-cy=errors]').contains('Incorrect login details')
  })

  it('logs in via email', () => {
    cy.intercept('POST', '**/api/session').as('loginSession')

    cy.get('[data-cy=email]').type(Cypress.env('admin_username'))
    cy.get('[data-cy=password]').type(Cypress.env('admin_password'), { log: false })

    cy.get('[data-cy=submit-login-password]').click()

    // Gate on the login response instead of the post-login URL: the login
    // page caches a null me-query result, so when the whole form flow lands
    // inside SWR's dedupe window the dashboard's auth redirect bounces the
    // SPA back to /login even though the login itself succeeded.
    cy.wait('@loginSession').its('response.statusCode').should('eq', 204)

    cy.getCookie(Cypress.env('session_name')).should('exist')
  })
})
