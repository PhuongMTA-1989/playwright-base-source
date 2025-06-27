#!/bin/bash

echo "🔍 Validating CI/CD Setup..."
echo "=================================="

# Check if GitHub workflows exist
if [ -d ".github/workflows" ]; then
    echo "✅ GitHub workflows directory exists"
    workflow_count=$(find .github/workflows -name "*.yml" | wc -l)
    echo "   Found $workflow_count workflow files"
else
    echo "❌ GitHub workflows directory missing"
fi

# Check required files
files=("package.json" "playwright.config.ts" "config/cucumber.js" "tsconfig.json")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
    fi
done

# Check npm scripts
echo ""
echo "📦 Available npm scripts:"
npm run 2>&1 | grep -E "(test|cucumber)" | head -10

# Check test structure
echo ""
echo "🧪 Test structure:"
if [ -d "tests" ]; then
    feature_count=$(find tests -name "*.feature" | wc -l)
    step_count=$(find tests -name "*.ts" | wc -l)
    echo "   Features: $feature_count"
    echo "   Step definitions: $step_count"
else
    echo "❌ Tests directory missing"
fi

# Test CI command
echo ""
echo "🚀 Testing CI smoke tests..."
npm run test:smoke > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Smoke tests pass - CI ready!"
else
    echo "❌ Smoke tests fail - check configuration"
fi

echo ""
echo "📋 Next steps:"
echo "1. Push code to GitHub repository"
echo "2. Enable GitHub Pages in repository settings"
echo "3. Set up branch protection rules"
echo "4. Configure repository variables if needed"
echo ""
echo "🎉 CI/CD setup complete!"
