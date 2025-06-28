#!/bin/bash

# Cucumber Test Runner Script
# This script provides various options to run Cucumber tests

echo "=== Cucumber Test Runner ==="
echo "1. Run all order flow tests"
echo "2. Run specific scenario by tag"
echo "3. Run tests with debug mode"
echo "4. Run tests with video recording"
echo "5. Run tests in headed mode"
echo "6. Run tests with specific browser"
echo ""

read -p "Select an option (1-6): " choice

case $choice in
  1)
    echo "Running all order flow tests..."
    npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
    ;;
  2)
    echo "Available tags: @signup, @login, @shopping, @checkout, @orders, @stock, @complete-flow, @e2e"
    read -p "Enter tag to run (e.g., @signup): " tag
    npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "$tag"
    ;;
  3)
    echo "Running tests with debug mode..."
    DEBUG_MODE=true npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
    ;;
  4)
    echo "Running tests with video recording..."
    HEADLESS=false npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
    ;;
  5)
    echo "Running tests in headed mode..."
    HEADLESS=false npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
    ;;
  6)
    echo "Available browsers: chromium, firefox, webkit"
    read -p "Enter browser name: " browser
    BROWSER=$browser npx cucumber-js --require tests/step-definitions/**/*.ts --require tests/features/**/*.feature --tags "@order-flow"
    ;;
  *)
    echo "Invalid option. Exiting..."
    exit 1
    ;;
esac 