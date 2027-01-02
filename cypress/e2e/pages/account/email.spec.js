describe('Account/Email', () => {
  beforeEach(() => {
    // Dedicated seed account: a mid-test credential leak only breaks this spec
    cy.login(Cypress.env('account_username'), Cypress.env('account_password'))
    cy.visit('/account/email')
  })

  it('renders', () => {
    cy.title().should('eq', 'Change Email | Account')
  })

  it('errors if incorrect current password', () => {
    cy.get('[data-cy=email]').type('aaa@aaa.com')
    cy.get('[data-cy=currentPassword]').type('aaaaaa')

    cy.get('[data-cy=submit-email-change]').click()

    cy.get('[data-cy=errors]').contains('Incorrect login details')
  })

  it('errors email used', () => {
    cy.get('[data-cy=email]').type(Cypress.env('account_username'))
    cy.get('[data-cy=currentPassword]').type(Cypress.env('account_password'))

    cy.get('[data-cy=submit-email-change]').click()

    cy.get('[data-cy=errors]').contains('You already have an account')
  })

  it('successfully changes email', () => {
    cy.get('[data-cy=email]').type('test@banmanagement.com')
    cy.get('[data-cy=currentPassword]').type(Cypress.env('account_password'))

    cy.get('[data-cy=submit-email-change]').click()

    cy.title().should('eq', 'Account')

    // Reset it
    cy.visit('/account/email')
    cy.get('[data-cy=email]').type(Cypress.env('account_username'))
    cy.get('[data-cy=currentPassword]').type(Cypress.env('account_password'))

    cy.get('[data-cy=submit-email-change]').click()

    cy.title().should('eq', 'Account')
  })
})
