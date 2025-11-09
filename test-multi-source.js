#!/usr/bin/env node

/**
 * Test script for multiple news sources
 */

import { spawn } from 'child_process';

console.log('🚀 Testing Multi-Source MCP AI News Server...\n');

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

// List sources
setTimeout(() => {
  console.log('\n2️⃣  Testing list_sources...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/call',
    params: {
      name: 'list_sources',
      arguments: {}
    }
  }) + '\n');
}, 1500);

// Test AI news from tech category
setTimeout(() => {
  console.log('\n3️⃣  Testing get_ai_news from tech category (limit: 3)...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_ai_news',
      arguments: {
        category: 'ai',
        limit: 3
      }
    }
  }) + '\n');
}, 3000);

// Test search across all sources
setTimeout(() => {
  console.log('\n4️⃣  Testing search_news across AI sources...');
  server.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: {
      name: 'search_news',
      arguments: {
        keywords: 'chatgpt,openai',
        category: 'all',
        limit: 3
      }
    }
  }) + '\n');
}, 10000);

// Cleanup
setTimeout(() => {
  console.log('\n🛑 Stopping server...');
  server.kill();
}, 20000);
