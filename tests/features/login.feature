@login
Feature: User Login

  Scenario Outline: User Login with valid credentials
    Given I am on the login page
    When I enter "<username>" and "<password>"
    And I click on the login button
    Then I should be logged in
    And I should see the welcome message

    Examples:
      | username | password  |
      | user1    | password1 |
      | user2    | password2 |
      | user3    | password3 |

  Scenario Outline: User Login with invalid credentials
    Given I am on the login page
    When I enter "<username>" and "<password>"
    And I click on the login button
    Then I should not be logged in
    And I should see the error message

    Examples:
      | username | password  |
      | user1    | password1 |
      | user2    | password2 |
      | user3    | password3 |

  Scenario Outline: User Login with empty credentials
    Given I am on the login page
    When I enter "<username>" and "<password>"
    And I click on the login button
    Then I should not be logged in
    And I should see the error message

    Examples:
      | username | password  |
      | ""       | password1 |
      | user2    | ""        |
      | ""       | ""        |
