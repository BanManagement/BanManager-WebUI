const data = require('../../../fixtures/e2e-data.json')

describe('Account/Password', () => {
  beforeEach(() => {
    // Dedicated seed account: a mid-test credential leak only breaks this spec
    cy.login(data.accountEmail, data.accountPassword)
    cy.visit('/account/password')
  })

  it('renders', () => {
    cy.title().should('eq', 'Change Password | Account')
  })

  it('errors if incorrect current password', () => {
    cy.get('[data-cy=currentPassword]').type('aaaaaa')
    cy.get('[data-cy=newPassword]').type('aaaaaa')
    cy.get('[data-cy=confirmPassword]').type('aaaaaa')

    cy.get('[data-cy=submit-password-change]').click()

    cy.get('[data-cy=errors]').contains('Incorrect login details')
  })

  it('errors if new password weak', () => {
    cy.get('[data-cy=currentPassword]').type(data.accountPassword)
    cy.get('[data-cy=newPassword]').type('aaaaaa')
    cy.get('[data-cy=confirmPassword]').type('aaaaaa')

    cy.get('[data-cy=submit-password-change]').click()

    cy.get('[data-cy=errors]').contains('This password isn\'t safe to use')
  })

  it('successfully changes password', () => {
    const originalPassword = data.accountPassword
    const newPassword = 'kb^5L^$CxViyPS4G'

    cy.get('[data-cy=currentPassword]').type(originalPassword)
    cy.get('[data-cy=newPassword]').type(newPassword)
    cy.get('[data-cy=confirmPassword]').type(newPassword)

    cy.get('[data-cy=submit-password-change]').click()

    cy.title().should('eq', 'Account')

    // Reset back to original password so this spec's remaining tests still work
    cy.visit('/account/password')
    cy.get('[data-cy=currentPassword]').type(newPassword)
    cy.get('[data-cy=newPassword]').type(originalPassword)
    cy.get('[data-cy=confirmPassword]').type(originalPassword)

    cy.get('[data-cy=submit-password-change]').click()

    cy.title().should('eq', 'Account')
  })
})
