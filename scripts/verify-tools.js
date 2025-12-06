
const fs = require('fs');
const path = require('path');

// Read files
const registryPath = path.join(__dirname, '../src/lib/registry.ts');
const workerPath = path.join(__dirname, '../src/lib/workers/worker.ts');

const registryContent = fs.readFileSync(registryPath, 'utf8');
const workerContent = fs.readFileSync(workerPath, 'utf8');

// Extract actions from registry
// Looking for: action: "ACTION_NAME"
const actionRegex = /action:\s*"([A-Z_]+)"/g;
const actions = new Set();
let match;
while ((match = actionRegex.exec(registryContent)) !== null) {
  actions.add(match[1]);
}

console.log(`Found ${actions.size} unique actions in registry.`);

// Verify each action in worker
const missingActions = [];
const implementedActions = [];

actions.forEach(action => {
  // Look for: action === 'ACTION_NAME' or case 'ACTION_NAME':
  const implementationRegex = new RegExp(`(action\\s*===\\s*['"]${action}['"]|case\\s*['"]${action}['"]:|if\\s*\\(action\\s*===\\s*['"]${action}['"]\\))`);
  
  if (implementationRegex.test(workerContent)) {
    implementedActions.push(action);
  } else {
    missingActions.push(action);
  }
});

const output = `
Found ${actions.size} unique actions in registry.
Implemented: ${implementedActions.length}
Missing: ${missingActions.length}
${missingActions.length > 0 ? '❌ Missing implementations for: ' + missingActions.join(', ') : '✅ All actions appear to be implemented in worker.ts'}
`;

fs.writeFileSync('verify-tools-result.txt', output);
console.log(output);

if (missingActions.length > 0) {
  process.exit(1);
}

