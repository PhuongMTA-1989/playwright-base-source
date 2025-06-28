# Cucumber Testing with Playwright

This document explains how to use the Cucumber feature files and step definitions for the e-commerce order flow testing.

## Overview

The Cucumber tests are organized into feature files and step definitions that provide a behavior-driven development (BDD) approach to testing the e-commerce application.

## File Structure

```
tests/
├── features/
│   ├── login.feature          # Login functionality tests
│   └── order-flow.feature     # Complete order flow tests
├── step-definitions/
│   ├── login.ts               # Login step definitions
│   └── main-flow-order.spec.ts # Order flow step definitions
└── pages/
    └── loginPage.ts           # Page object for login
```

## Feature Files

### order-flow.feature

This feature file contains comprehensive scenarios for the complete e-commerce order flow:

- **@signup**: User registration process
- **@login**: User authentication process  
- **@shopping**: Product selection and cart management
- **@checkout**: Order checkout process
- **@orders**: Order management and verification
- **@stock**: Product stock verification
- **@complete-flow**: End-to-end order flow with data tables
- **@e2e**: End-to-end testing scenarios

## Step Definitions

### main-flow-order.spec.ts

This file contains all the step definitions for the order flow scenarios:

#### Setup and Teardown
- **Before hook**: Initializes browser, test data, and tracing
- **After hook**: Takes screenshots on failure, saves test results, and cleans up

#### Given Steps (Preconditions)
- `I am on the e-commerce homepage`: Navigates to the application

#### When Steps (Actions)
- User interactions (clicks, form filling, navigation)
- Complex workflows (signup, login, checkout)
- Data-driven steps with parameters

#### Then Steps (Assertions)
- Verification of UI elements
- Data validation
- State checking

## Running Tests

### Using the Test Runner Script

```bash
# Make the script executable
chmod +x scripts/run-cucumber-tests.sh

# Run the interactive test runner
./scripts/run-cucumber-tests.sh
```

### Direct Cucumber Commands

```bash
# Run all order flow tests
npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"

# Run specific scenario
npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@signup"

# Run with debug mode
DEBUG_MODE=true npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"

# Run in headed mode
HEADLESS=false npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
```

## Environment Variables

- `HEADLESS`: Set to 'false' to run in headed mode
- `DEBUG_MODE`: Set to 'true' to enable debug delays
- `BROWSER`: Specify browser (chromium, firefox, webkit)

## Test Data Management

The tests use the `DataHelper` utility to:
- Generate dynamic test data
- Save user credentials
- Save test results
- Manage test state

## Features

### 1. Comprehensive Test Coverage
- Complete user journey from signup to order completion
- Individual component testing
- End-to-end workflow validation

### 2. Data-Driven Testing
- Scenario outlines with multiple test data sets
- Dynamic user credential generation
- Parameterized test scenarios

### 3. Robust Error Handling
- Automatic screenshot capture on failure
- Detailed error logging
- Test result persistence

### 4. Debugging Support
- Video recording and tracing
- Debug mode with delays
- Headed mode for visual debugging

### 5. Test Organization
- Tagged scenarios for selective execution
- Modular step definitions
- Reusable test components

## Example Scenarios

### Basic Signup Flow
```gherkin
@signup @positive
Scenario: Complete user signup process
  When I click the "Sign in" button
  And I click the "Sign up" link
  And I fill in the signup form with valid credentials
  And I click the "Sign up" button
  Then I should be successfully signed up
  And I should see my profile information displayed correctly
```

### End-to-End Order Flow
```gherkin
@complete-flow @e2e
Scenario Outline: Complete end-to-end order flow
  When I complete the signup process with username "<username>" and email "<email>"
  And I logout and login with the same credentials
  And I add "<quantity>" items of product to cart
  And I complete the checkout process with delivery address
  And I place the order
  Then the order should be successfully created
  And I should see the order in "My Orders" with "Pending" status
  And the product stock should be reduced by "<quantity>"

  Examples:
    | username        | email                    | quantity |
    | testuser001     | testuser001@example.com  | 1        |
    | testuser002     | testuser002@example.com  | 2        |
    | testuser003     | testuser003@example.com  | 3        |
```

## Best Practices

1. **Use Descriptive Step Names**: Make steps readable and self-documenting
2. **Implement Proper Hooks**: Use Before/After hooks for setup and cleanup
3. **Handle Async Operations**: Use proper waits and timeouts
4. **Implement Error Handling**: Capture screenshots and logs on failure
5. **Use Data Helpers**: Centralize test data management
6. **Tag Scenarios**: Use meaningful tags for test organization
7. **Keep Steps Atomic**: Each step should do one specific thing
8. **Use Page Objects**: Separate UI interaction logic from step definitions

## Troubleshooting

### Common Issues

1. **Step Definition Not Found**: Ensure step definitions are properly imported
2. **Timeout Errors**: Increase timeouts or add explicit waits
3. **Element Not Found**: Check locators and page state
4. **Test Data Issues**: Verify DataHelper configuration

### Debug Tips

1. Run tests in headed mode to see what's happening
2. Enable debug mode for additional delays
3. Check generated screenshots and trace files
4. Review console logs for detailed error information 