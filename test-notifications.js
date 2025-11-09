#!/usr/bin/env node

/**
 * Test script for notification and scheduling features
 */

import { spawn } from 'child_process';

console.log('🔔 Testing Notification & Scheduling Features...\n');

const server = spawn('node', ['build/index.js']);
let responseBuffer = '';

// Handle server output
server.stdout.on('data', (data) => {
  responseBuffer += data.toString();

  const lines = responseBuffer.split('\n');
  responseBuffer = lines.pop() || '';

  lines.forEach(line => {
    if (line.trim()) {
      try {
        const response = JSON.parse(line);
        console.log('📥 Response:', JSON.stringify(response, null, 2));
      } catch (e) {
        console.log('📄 Raw output:', line);
      }
    }
  });
});

server.stderr.on('data', (data) => {
  console.log('ℹ️  Server log:', data.toString().trim());
});

server.on('close', (code) => {
  console.log(`\n✅ Test completed (exit code: ${code})`);
});

// Initialize
setTimeout(() => {
  console.log('1️⃣  Initializing...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' }
    }
  }) + '\n');
}, 500);

// Get current config
setTimeout(() => {
  console.log('\n2️⃣  Getting current configuration...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'get_config',
      arguments: {}
    }
  }) + '\n');
}, 1500);

// Configure schedule (but keep it disabled for testing)
setTimeout(() => {
  console.log('\n3️⃣  Configuring schedule...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'configure_schedule',
      arguments: {
        enabled: false,  // Disabled for testing
        cronExpression: '0 8 * * *',
        timezone: 'Australia/Sydney',
        category: 'ai',
        limit: 5
      }
    }
  }) + '\n');
}, 3000);

// Configure notifications
setTimeout(() => {
  console.log('\n4️⃣  Configuring notifications...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: {
      name: 'configure_notifications',
      arguments: {
        desktop: {
          enabled: true,
          title: 'AI News Test',
          sound: true
        },
        email: {
          enabled: false  // Disabled for testing
        }
      }
    }
  }) + '\n');
}, 5000);

// Test sending digest now (desktop only)
setTimeout(() => {
  console.log('\n5️⃣  Testing send_digest_now (desktop notification)...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: {
      name: 'send_digest_now',
      arguments: {
        desktop: true,
        email: false
      }
    }
  }) + '\n');
}, 7000);

// Cleanup
setTimeout(() => {
  console.log('\n🛑 Stopping server...');
  server.kill();
}, 20000);
