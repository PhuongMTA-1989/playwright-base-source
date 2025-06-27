# Playwright Automation with TypeScript

## Overview
This repository contains a Playwright automation project using TypeScript. It includes a basic setup for running tests, with configurations for different environments and a sample test case.

## Getting Started
### Prerequisites
- Node.js (v14 or later)
- npm
- TypeScript

### Installation
1. Clone the repository:
```bash
git clone https://github.com/your-username/playwright-automation-ts.git
```
1. Navigate to the project directory:
```bash
cd playwright-automation-ts
```
1. Install the dependencies:
```bash
npm install
```

## Run test with Playwright
```bash
npm run test
```

## Run test with Cucumber
```bash
npm run cucumber

npm run cucumber -- --tags "@positive and @smoke" --fail-fast
npm run cucumber
npm run cucumber -- --tags "@smoke" --fail-fas
```