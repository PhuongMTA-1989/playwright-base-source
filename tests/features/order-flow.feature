@order-flow
Feature: E-commerce Order Flow
  As a customer
  I want to complete a full order process
  So that I can purchase products from the e-commerce platform

  Background:
    Given I am on the e-commerce homepage

  @signup @positive
  Scenario: Complete user signup process
    Given I am logged out
    When I click the "Sign in" button
    And I click the "Sign up" link
    And I fill in the signup form with valid credentials
    And I click the "Sign up" button
    And I logout from my account
    And I fill in the login form with valid credentials
    And I click the "Login" button
    And I Go to the Profile page
    Then I should be successfully logged in to the profile page
    And I should see my profile information displayed correctly

  @shopping @positive
  Scenario: Add product to cart
    When I navigate to the shopping page
    And I select a product from the product list
    And I increase the quantity to "3"
    And I add the product to cart
    And I go to cart
    Then the product should be added to my cart with correct quantity

  @checkout @positive
  Scenario: Complete checkout process
    When I proceed to checkout
    And I fill in the delivery address information
    And I select "Cash on Delivery" payment method
    And I place the order
    Then the order should be placed successfully
    And I can navigate to the My Orders page

  # @orders @positive
  #   Scenario: View Order in My Orders page
  #     When I navigate to "My Orders" page
  #     Then I should see the order list with "Pending" status

  @orders @positive
  Scenario: View and verify order details
    When I navigate to "My Orders" page
    And I view the order details
    Then I should see the order with "Pending" status
    And I should see the correct product quantity
    And I should see the correct shipping address
    And I should see the correct order total

  @stock @positive
  Scenario: Verify product stock after order
    When I return to the shopping page
    Then the product stock should be reduced by the ordered quantity

# @complete-flow @e2e
# Scenario Outline: Complete end-to-end order flow
#   When I complete the signup process with username "<username>" and email "<email>"
#   And I logout and login with the same credentials
#   And I add "<quantity>" items of product to cart
#   And I complete the checkout process with delivery address
#   And I place the order
#   Then the order should be successfully created
#   And I should see the order in "My Orders" with "Pending" status
#   And the product stock should be reduced by "<quantity>"

#   Examples:
#     | username        | email                    | quantity |
#     | testuser001     | testuser001@example.com  | 1        |
#     | testuser002     | testuser002@example.com  | 2        |
#     | testuser003     | testuser003@example.com  | 3        |
