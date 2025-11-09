# Testing Guide

Comprehensive guide for testing your MCP AI News Server.

## Quick Test

```bash
npm test
```

This runs the automated test suite that verifies all tools are working correctly.

---

## Testing Methods

### 1. Automated Test (Recommended First)

**Command:**
```bash
npm test
```

**What it tests:**
- Server initialization
- Tool discovery (tools/list)
- get_ai_news tool
- search_news tool
- Response formatting

**Expected output:**
```
🚀 Starting MCP AI News Server Test...
ℹ️  Server log: AI News MCP Server running on stdio
1️⃣  Sending initialize request...
📥 Response: { "result": { ... } }
2️⃣  Requesting list of tools...
📥 Response: { "tools": [...] }
3️⃣  Testing get_ai_news tool...
📥 Response: { "content": [...] }
4️⃣  Testing search_news tool...
📥 Response: { "content": [...] }
✅ Test completed
```

---

### 2. Claude Desktop Testing (Real-World Usage)

#### Setup
```bash
npm run setup:claude
```

#### Restart Claude Desktop
Completely quit and reopen Claude Desktop.

#### Test Prompts

**Basic AI News:**
```
Get me the latest AI news from Hacker News
```

**With Limits:**
```
Show me 5 AI-related posts from Hacker News
```

**Front Page Only:**
```
Get AI news from the Hacker News front page
```

**Custom Search:**
```
Search Hacker News for articles about GPT-4
```

**Multiple Keywords:**
```
Find news about OpenAI, ChatGPT, or Claude
```

**Specific Topics:**
```
Look for recent posts about machine learning and neural networks
```

#### Expected Behavior

✅ **Success Indicators:**
- Hammer icon (🔨) visible in Claude Desktop
- Claude responds with news items
- Links are clickable
- Publication dates are shown

❌ **Failure Indicators:**
- No hammer icon
- Error messages about unavailable tools
- Claude says it can't access news

---

### 3. MCP Inspector Testing (Visual Debugging)

#### Install Inspector
```bash
npm install -g @modelcontextprotocol/inspector
```

#### Run Inspector
```bash
npx @modelcontextprotocol/inspector node build/index.js
```

#### In the Web Interface

1. **View Available Tools**
   - Should show `get_ai_news` and `search_news`
   - Check schemas are correct

2. **Test get_ai_news**
   ```json
   {
     "limit": 5,
     "source": "newest"
   }
   ```

3. **Test search_news**
   ```json
   {
     "keywords": "gpt,openai",
     "limit": 3
   }
   ```

4. **Check Response**
   - Content type should be "text"
   - Should contain formatted news items
   - Links should be valid

---

### 4. Manual JSON-RPC Testing

For low-level protocol testing.

#### Create test file: `manual-test.js`

```javascript
import { spawn } from 'child_process';

const server = spawn('node', ['build/index.js']);

// Helper to send request
function send(request) {
  console.log('→', JSON.stringify(request));
  server.stdin.write(JSON.stringify(request) + '\n');
}

// Handle responses
server.stdout.on('data', (data) => {
  console.log('←', data.toString());
});

server.stderr.on('data', (data) => {
  console.log('LOG:', data.toString());
});

// Test sequence
setTimeout(() => {
  send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test', version: '1.0.0' }
    }
  });
}, 500);

setTimeout(() => {
  send({
    jsonrpc: '2.0',
    id: 2,
    method: 'tools/list',
    params: {}
  });
}, 1500);

setTimeout(() => {
  send({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'get_ai_news',
      arguments: { limit: 3 }
    }
  });
}, 2500);

setTimeout(() => {
  server.kill();
}, 6000);
```

#### Run manual test
```bash
node manual-test.js
```

---

### 5. Direct Server Testing

#### Start server manually
```bash
node build/index.js
```

**Expected output:**
```
AI News MCP Server running on stdio
```

**To exit:** Press `Ctrl+C`

This verifies:
- Server starts without errors
- Dependencies are installed
- Build is successful

---

### 6. Network/RSS Testing

#### Test RSS feeds directly
```bash
curl -I https://hnrss.org/newest
```

**Expected:**
```
HTTP/2 200
content-type: application/rss+xml
```

#### Test with parser
Create `test-rss.js`:
```javascript
import Parser from 'rss-parser';

const parser = new Parser();

console.log('Fetching RSS feed...');
const feed = await parser.parseURL('https://hnrss.org/newest');

console.log('Feed title:', feed.title);
console.log('Items:', feed.items.length);
console.log('\nFirst item:', feed.items[0].title);
```

Run:
```bash
node test-rss.js
```

---

## Verification Checklist

### Pre-Testing
- [ ] Node.js v20+ installed (`node --version`)
- [ ] Dependencies installed (`npm install`)
- [ ] Project built (`npm run build`)
- [ ] `build/index.js` exists

### Automated Tests
- [ ] `npm test` passes
- [ ] All 4 test steps complete
- [ ] No error messages in output
- [ ] News items are returned

### Claude Desktop Integration
- [ ] Config file created/updated
- [ ] Absolute path used in config
- [ ] Claude Desktop restarted
- [ ] Hammer icon visible
- [ ] Tools respond to queries
- [ ] Results formatted correctly

### Manual Verification
- [ ] Server starts without errors
- [ ] JSON-RPC responses valid
- [ ] RSS feeds accessible
- [ ] AI filtering working
- [ ] Search functionality working

---

## Common Test Scenarios

### Test 1: Basic Functionality
```bash
npm test
```
**Pass criteria:** All steps complete, news items returned

### Test 2: Different Limits
In Claude Desktop:
```
Get 3 AI news items
Get 15 AI news items
```
**Pass criteria:** Correct number of items returned

### Test 3: Source Selection
In Claude Desktop:
```
Get AI news from newest posts
Get AI news from front page
```
**Pass criteria:** Different results from different sources

### Test 4: Keyword Search
In Claude Desktop:
```
Search for "transformer"
Search for "chatgpt, gpt-4"
Search for "llm"
```
**Pass criteria:** Relevant results for each keyword

### Test 5: Edge Cases
In Claude Desktop:
```
Get 0 AI news items
Search for "xyzabc123impossible"
```
**Pass criteria:** Graceful handling (0 results message)

---

## Performance Testing

### Response Time Test

```javascript
import { spawn } from 'child_process';

const start = Date.now();
const server = spawn('node', ['build/index.js']);

server.stdout.once('data', () => {
  const duration = Date.now() - start;
  console.log(`Server started in ${duration}ms`);
  server.kill();
});

server.stdin.write(JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/list',
  params: {}
}) + '\n');
```

**Expected:** < 2 seconds

### Load Test

```javascript
// Send 10 requests rapidly
for (let i = 0; i < 10; i++) {
  // ... send get_ai_news request
}
```

**Expected:** All requests complete successfully

---

## Debugging Failed Tests

### Test fails: "Cannot find module"
```bash
npm install
npm run build
```

### Test fails: "RSS feed timeout"
- Check internet connection
- Try again later
- Test RSS feed directly: `curl https://hnrss.org/newest`

### Test fails: "Port already in use"
Not applicable (uses stdio, not ports)

### Claude Desktop: Tools not appearing
1. Check config file path:
   ```bash
   cat ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

2. Verify absolute path in config

3. Check Claude Desktop logs:
   ```bash
   tail -f ~/Library/Logs/Claude/mcp*.log
   ```

4. Ensure server builds:
   ```bash
   npm run build
   ls build/index.js
   ```

### Claude Desktop: "Tool execution failed"
1. Test server standalone: `npm test`
2. Check server logs in Claude Desktop logs
3. Verify RSS feeds are accessible

---

## Test Coverage

| Component | Test Method | Coverage |
|-----------|-------------|----------|
| Server initialization | Automated | ✅ |
| Tool discovery | Automated | ✅ |
| get_ai_news | Automated + Claude | ✅ |
| search_news | Automated + Claude | ✅ |
| AI filtering | Automated | ✅ |
| Error handling | Manual | ⚠️ Partial |
| RSS parsing | Integration | ✅ |
| Claude Desktop | Manual | ✅ |

---

## Continuous Testing

### During Development
```bash
# Watch mode (if using nodemon)
npm install --save-dev nodemon
npx nodemon --watch src --exec "npm run build && npm test"
```

### Before Committing
```bash
npm run build && npm test
```

### After Installation
```bash
npm test
npm run setup:claude
# Restart Claude Desktop
# Test in Claude Desktop
```

---

## Test Reports

### Generate Test Output
```bash
npm test > test-results.txt 2>&1
```

### Review Results
```bash
cat test-results.txt
```

### Share Results
Include `test-results.txt` when reporting issues.

---

## Additional Resources

- [MCP Inspector Docs](https://modelcontextprotocol.io/docs/tools/inspector)
- [JSON-RPC 2.0 Spec](https://www.jsonrpc.org/specification)
- [Hacker News RSS](https://hnrss.org/)

---

## Getting Help

If tests fail:
1. Review error messages carefully
2. Check Prerequisites section in README
3. Run `npm test` for detailed output
4. Check Claude Desktop logs
5. Create an issue with test output
