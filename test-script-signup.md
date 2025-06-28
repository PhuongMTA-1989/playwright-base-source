# Signup Flow Test Script

## Overview
This document describes the complete signup flow implementation for the e-commerce platform using Playwright with Cucumber BDD.

## Test Flow: Complete Signup Process (signup -> check display -> logout -> log in -> check display)

### 1. Initial Setup
- Navigate to e-commerce homepage
- Verify page loads correctly
- Check for sign-in button presence

### 2. Signup Process
- Click "Sign in" button (usually on homepage)
- Click "Sign up" link (redirects to signup page)
- Fill in signup form with valid credentials:
  - Email: dynamically generated unique email
  - Password: secure password
  - Confirm Password: same as password
- Click "Sign up" button
- Wait for signup completion

### 3. Profile Verification After Signup
- Verify successful navigation away from signup page
- Check for profile/dashboard elements:
  - Profile section
  - Welcome message
  - User information display
  - Dashboard elements
- Verify user is properly authenticated

### 4. Logout Process
- Locate and click logout button/link
- Wait for logout completion
- Verify user is redirected to appropriate page
- Confirm user is no longer authenticated

### 5. Login Process
- Navigate back to sign-in page
- Fill in login form with same credentials used for signup
- Click "Login" button
- Wait for login completion

### 6. Profile Verification After Login
- Verify successful login
- Check for same profile/dashboard elements as after signup
- Verify user information is displayed correctly
- Confirm user is properly authenticated again

## Implementation Details

### Page Objects
- `SignupPage`: Handles all signup-related interactions
- Extends `BasePage` for common functionality
- Includes methods for form filling, navigation, and verification

### Step Definitions
- `signup.ts`: Contains all Cucumber step definitions
- Handles both positive and negative test scenarios
- Includes proper setup/teardown hooks
- Generates dynamic test credentials for each test run

### Test Data Management
- Uses `DataHelper` for dynamic credential generation
- Saves test credentials for potential reuse
- Includes validation and cleanup functionality

### Error Handling
- Comprehensive error message verification
- Screenshot capture on test failures
- Proper timeout handling for all operations

## Test Scenarios

### Positive Scenarios
1. **Complete signup process with profile verification**
   - Tags: `@signup @positive @signup-flow`
   - Verifies successful signup and profile display

2. **Complete signup to login flow with profile verification**
   - Tags: `@signup @positive @signup-flow`
   - Tests full flow: signup → logout → login → profile verification

### Negative Scenarios
1. **Signup with invalid email format**
   - Tags: `@signup @negative`
   - Tests validation for malformed email addresses

2. **Signup with mismatched passwords**
   - Tags: `@signup @negative`
   - Tests password confirmation validation

3. **Login with non-existent credentials**
   - Tags: `@login @negative`
   - Tests authentication failure handling

## Running the Tests

### Run all signup flow tests:
```bash
npm run test:cucumber -- --tags "@signup-flow"
```

### Run only positive scenarios:
```bash
npm run test:cucumber -- --tags "@signup @positive"
```

### Run only negative scenarios:
```bash
npm run test:cucumber -- --tags "@signup @negative"
```

### Run with visual debugging:
```bash
HEADLESS=false npm run test:cucumber -- --tags "@signup-flow"
```

## Expected Results

### Successful Signup Flow
1. User should be able to complete signup with valid credentials
2. Profile information should be displayed correctly after signup
3. User should be able to logout successfully
4. User should be able to login with the same credentials
5. Profile information should be displayed correctly after login

### Error Handling
1. Invalid credentials should show appropriate error messages
2. Users should remain on appropriate pages when errors occur
3. Form validation should prevent submission with invalid data

## Technical Notes

### Locator Strategy
- Uses role-based selectors for better accessibility
- Includes fallback selectors for different UI implementations
- Handles dynamic content loading with proper waits

### Test Isolation
- Each test generates fresh credentials
- Proper cleanup after each test scenario
- No test data conflicts between runs

### Cross-browser Compatibility
- Tests run in headless mode by default
- Supports visual debugging mode
- Compatible with different browser configurations 