@signup-flow
Feature: E-commerce User Registration and Authentication Flow
  As a customer
  I want to register for an account and authenticate myself
  So that I can access the e-commerce platform and manage my profile

  Background:
    Given I am on the e-commerce homepage

  @signup @positive @signup-flow
  Scenario: Complete signup to login flow with profile verification
    When I click the "Sign in" button
    And I click the "Sign up" link
    And I fill in the signup form with valid credentials
    And I click the "Sign up" button
    Then I should be successfully signed up
    And I should see my profile information displayed correctly
    When I logout from my account
    And I click the "Sign in" button
    And I fill in the login form with valid credentials
    And I click the "Login" button
    Then I should be successfully logged in to the e-commerce site
    And I should see my profile information displayed correctly

  @signup @negative
  Scenario: Signup with invalid email format
    When I click the "Sign in" button
    And I click the "Sign up" link
    And I fill in the signup form with invalid credentials
    And I click the "Sign up" button
    Then I should see an error message
    And I should remain on the signup page

  @signup @negative
  Scenario: Signup with mismatched passwords
    When I click the "Sign in" button
    And I click the "Sign up" link
    And I fill in the signup form with the following credentials:
      | email           | password | confirmPassword |
      | test@email.com  | secret   | different       |
    And I click the "Sign up" button
    Then I should see an error message
    And I should remain on the signup page