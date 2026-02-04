#!/usr/bin/env node
const fs = require('fs');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

// Load schema and data
const schema = JSON.parse(fs.readFileSync('./schema/agent.schema.json', 'utf8'));
const data = JSON.parse(fs.readFileSync('./registry/agents.json', 'utf8'));

// Validate
const validate = ajv.compile(schema);
const valid = validate(data);

if (valid) {
  console.log('✅ Registry is valid');
  console.log(`   ${data.agents.length} agents registered`);
  
  // Check for duplicates
  const addresses = data.agents.map(a => a.address.toLowerCase());
  const duplicates = addresses.filter((a, i) => addresses.indexOf(a) !== i);
  if (duplicates.length > 0) {
    console.error('❌ Duplicate addresses found:', duplicates);
    process.exit(1);
  }
  
  process.exit(0);
} else {
  console.error('❌ Registry validation failed:');
  validate.errors.forEach(err => {
    console.error(`   ${err.instancePath}: ${err.message}`);
  });
  process.exit(1);
}
