# Changelog

All notable changes to the MCP AI News Server will be documented in this file.

## [2.1.0] - 2025-11-09

### 🎉 New Feature: Scheduled Notifications & Email Digests

#### Added
- **Scheduled Digests**: Automatic delivery of AI news at configured times
  - Cron-based scheduling with timezone support
  - Default: 8 AM daily (Australia/Sydney timezone)
  - Fully configurable schedule, category, and limit

- **Desktop Notifications**: System notifications for news digests
  - Native notifications on macOS, Windows, Linux
  - Configurable title and sound
  - Shows count of AI news items

- **Email Digests**: Beautiful HTML emails with latest AI news
  - Professional HTML formatting
  - Mobile-responsive design
  - Direct links to articles
  - Source attribution and publication dates
  - SMTP configuration for any email provider

- **New Tools**:
  - `configure_schedule`: Set up scheduled digest delivery
  - `configure_notifications`: Configure email and desktop notifications
  - `get_config`: View current configuration
  - `send_digest_now`: Send digest immediately (testing/on-demand)

- **Configuration System**:
  - JSON-based configuration file (`config.json`)
  - Example configuration provided (`config.example.json`)
  - Persistent settings across restarts
  - Configurable via tools or direct file editing

- **Dependencies**:
  - `node-cron`: Scheduling engine
  - `nodemailer`: Email delivery
  - `node-notifier`: Desktop notifications

- **Documentation**:
  - New `NOTIFICATIONS.md`: Complete notification guide
  - Gmail setup instructions
  - Cron expression reference
  - Timezone guide
  - Troubleshooting section

#### Changed
- Server version updated to 2.1.0
- Package description updated
- Enhanced startup logging with scheduler status

#### Technical
- New `ConfigManager` class for settings management
- New `NotificationService` class for delivery
- Scheduler runs in background with configurable timezone
- Email templates with HTML and plain text versions
- News item parser for notification formatting

### Quick Start

1. **Enable desktop notifications:**
```
Configure notifications with desktop enabled
```

2. **Set up daily digest:**
```
Configure schedule for 8 AM daily
```

3. **Test it:**
```
Send me a digest now
```

See [NOTIFICATIONS.md](./NOTIFICATIONS.md) for complete guide.

---

## [2.0.0] - 2025-11-09

### 🎉 Major Update: Multi-Source Support

#### Added
- **18 new news sources** across multiple categories
  - Tech News: TechCrunch, Ars Technica, The Verge, Wired, Engadget, ZDNet
  - AI Publications: MIT Tech Review, VentureBeat, AI Trends, Google AI, NVIDIA, Microsoft AI
  - Research: arXiv AI, arXiv ML, arXiv Computational Linguistics
  - Community: Dev.to, Medium AI, Medium ML

- **New Tool: `list_sources`**
  - Lists all 20 available news sources
  - Organized by category
  - Shows URLs for each source

- **Category System**
  - `hackernews`: Hacker News feeds (2 sources)
  - `tech`: Major tech publications (6 sources)
  - `ai`: AI-specific publications and company blogs (6 sources)
  - `research`: Academic papers from arXiv (3 sources)
  - `community`: Developer communities and blogs (3 sources)
  - `all`: All sources combined (20 sources)

- **Enhanced Parameters**
  - `category`: Select predefined category of sources
  - `sources`: Array to specify exact sources to fetch
  - Both tools now support category and source filtering

- **Documentation**
  - New `SOURCES.md`: Complete guide to all news sources
  - Updated `README.md`: Reflects multi-source capabilities
  - Updated `TESTING.md`: New test examples
  - New `CHANGELOG.md`: This file

- **Testing**
  - `test-multi-source.js`: Test script for multi-source functionality
  - `npm run test:multi`: New test command

#### Changed
- **Parallel Fetching**: All feeds now fetched simultaneously for better performance
- **Response Format**: Now includes source name for each news item
- **AI Keywords**: Expanded list with more terms (diffusion, copilot, embedding, etc.)
- **Version**: Bumped to 2.0.0 (breaking changes in API)
- **Error Handling**: Improved to continue with working feeds if some fail

#### Technical Improvements
- Refactored feed fetching into reusable method
- Added `getSourcesToFetch()` helper for source selection logic
- Better TypeScript type organization with feed categories
- Improved error logging for failed feeds

### Breaking Changes
- `get_ai_news` parameter `source` removed (was "newest"/"frontpage")
- New parameters: `category` and `sources` array
- Response format now includes source field

### Migration Guide

**Old (v1.0.0):**
```javascript
{
  limit: 10,
  source: "newest"  // or "frontpage"
}
```

**New (v2.0.0):**
```javascript
// For all sources
{
  limit: 10,
  category: "all"
}

// For Hacker News only
{
  limit: 10,
  category: "hackernews"
}

// For specific sources
{
  limit: 10,
  sources: ["hackernews", "techcrunch"]
}
```

---

## [1.0.0] - 2025-11-09

### Initial Release

#### Features
- MCP server implementation
- Integration with Claude Desktop
- Two tools: `get_ai_news` and `search_news`
- Hacker News RSS feed support (newest and frontpage)
- AI content filtering with keyword matching
- TypeScript implementation
- Comprehensive documentation

#### Tools
- **get_ai_news**: Fetch AI-related news from Hacker News
  - Parameters: `limit`, `source`
  - Auto-filters for AI/ML keywords

- **search_news**: Search for specific keywords
  - Parameters: `keywords`, `limit`
  - Searches titles and content

#### Documentation
- README.md with full instructions
- QUICKSTART.md for fast setup
- TESTING.md with multiple test methods
- ARCHITECTURE.md with system design
- PROJECT_SUMMARY.md with overview
- Setup scripts for Claude Desktop

#### Infrastructure
- TypeScript configuration
- Build system with tsc
- Automated test suite
- Claude Desktop integration
- Error handling
- RSS feed parsing

---

## Version History

| Version | Date | Description |
|---------|------|-------------|
| 2.0.0 | 2025-11-09 | Multi-source support (20 feeds) |
| 1.0.0 | 2025-11-09 | Initial release (Hacker News only) |

---

## Upgrade Instructions

### From 1.0.0 to 2.0.0

1. **Pull latest code:**
   ```bash
   git pull
   ```

2. **Rebuild:**
   ```bash
   npm run build
   ```

3. **Update Claude Desktop config** (if using custom parameters):
   - No changes needed to config file
   - Server will auto-upgrade

4. **Test:**
   ```bash
   npm run test:multi
   ```

5. **Restart Claude Desktop**

### Code Changes (if you modified the server)

If you customized the server code:

1. Update any tool calls from `source` to `category` or `sources`
2. Update response parsing to handle the new `source` field
3. Review SOURCES.md for new available sources

---

## Future Roadmap

Potential features for future versions:

### v2.1.0 (Planned)
- [ ] Caching layer to reduce API calls
- [ ] Rate limiting per source
- [ ] Custom keyword lists per source
- [ ] Source health monitoring
- [ ] Response time optimization

### v2.2.0 (Planned)
- [ ] Reddit integration
- [ ] Twitter/X integration
- [ ] YouTube AI channels
- [ ] Newsletter aggregation
- [ ] Podcast feeds

### v3.0.0 (Planned)
- [ ] Resource support (save articles)
- [ ] Prompt templates
- [ ] AI-powered summarization
- [ ] Sentiment analysis
- [ ] Trending topics detection
- [ ] Personalized recommendations

---

## Contributing

To suggest new features or report issues:
1. Check existing issues
2. Create new issue with details
3. Submit PR with changes

---

## Links

- **Documentation**: See README.md
- **Sources Guide**: See SOURCES.md
- **Testing Guide**: See TESTING.md
- **Architecture**: See ARCHITECTURE.md
