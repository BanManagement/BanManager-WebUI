const { accountEmail, accountPassword } = require('../../../fixtures/e2e-data.json')

const changeEmail = (email, currentPassword) => {
  cy.get('[data-cy=email]').type(email)
  cy.get('[data-cy=currentPassword]').type(currentPassword)

  cy.get('[data-cy=submit-email-change]').click()

  cy.title().should('eq', 'Account')
}

describe('Account/Email', () => {
  beforeEach(() => {
    cy.loginAsAccount()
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
    cy.get('[data-cy=email]').type(accountEmail)
    cy.get('[data-cy=currentPassword]').type(accountPassword)

    cy.get('[data-cy=submit-email-change]').click()

    cy.get('[data-cy=errors]').contains('You already have an account')
  })

  it('successfully changes email', () => {
    changeEmail('test@banmanagement.com', accountPassword)

    // Reset it back so later account spec logins still work
    cy.visit('/account/email')
    changeEmail(accountEmail, accountPassword)
  })
})
