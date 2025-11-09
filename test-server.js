#!/usr/bin/env node

/**
 * Test script for the MCP AI News Server
 * This script sends JSON-RPC requests to test the server's functionality
 */

import { spawn } from 'child_process';

console.log('🚀 Starting MCP AI News Server Test...\n');

const server = spawn('node', ['build/index.js']);
let responseBuffer = '';

// Handle server output
server.stdout.on('data', (data) => {
  responseBuffer += data.toString();

  // Try to parse complete JSON-RPC messages
  const lines = responseBuffer.split('\n');
  responseBuffer = lines.pop() || ''; // Keep incomplete line in buffer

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

// Wait for server to initialize
setTimeout(() => {
  console.log('\n1️⃣  Sending initialize request...');
  const initRequest = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' }
    }
  };
  server.stdin.write(JSON.stringify(initRequest) + '\n');
}, 500);

// List available tools
setTimeout(() => {
  console.log('\n2️⃣  Requesting list of tools...');
  const listToolsRequest = {
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {}
  };
  server.stdin.write(JSON.stringify(listToolsRequest) + '\n');
}, 1500);

// Test get_ai_news tool
setTimeout(() => {
  console.log('\n3️⃣  Testing get_ai_news tool (limit: 3)...');
  const callToolRequest = {
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_ai_news',
      arguments: { limit: 3, source: 'newest' }
    }
  };
  server.stdin.write(JSON.stringify(callToolRequest) + '\n');
}, 2500);

// Test search_news tool
setTimeout(() => {
  console.log('\n4️⃣  Testing search_news tool (keywords: "openai,gpt")...');
  const searchRequest = {
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: {
      name: 'search_news',
      arguments: { keywords: 'openai,gpt', limit: 3 }
    }
  };
  server.stdin.write(JSON.stringify(searchRequest) + '\n');
}, 4000);

// Cleanup
setTimeout(() => {
  console.log('\n🛑 Stopping server...');
  server.kill();
}, 8000);
