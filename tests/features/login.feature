@login
Feature: User Authentication
  As a user
  I want to be able to log in to the application
  So that I can access my personal dashboard

  Background:
    Given I am on the login page

  @positive @smoke
  Scenario Outline: Successful login with valid credentials
    When I enter username "<username>" and password "<password>"
    And I click the login button
    Then I should be successfully logged in
    And I should see the dashboard

    Examples:
      | username            | password    |
      | user001@example.com | secret      |
      | user002@example.com | password123 |

  @negative
  Scenario Outline: Failed login with invalid credentials
    When I enter username "<username>" and password "<password>"
    And I click the login button
    Then I should see an error message
    And I should remain on the login page

    Examples:
      | username             | password    |
      | invalid@example.com  | wrongpass   |
      | test@example.com     | invalidpass |
      | nonexistent@test.com | password123 |

  @negative @validation
  Scenario Outline: Failed login with empty or missing credentials
    When I enter username "<username>" and password "<password>"
    And I click the login button
    Then I should see validation error messages
    And I should remain on the login page

    Examples:
      | username         | password    |
      | <empty>          | password123 |
      | test@example.com | <empty>     |
      | <empty>          | <empty>     |
