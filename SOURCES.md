# News Sources

Complete list of all news sources available in the MCP AI News Server.

## 📊 Overview

**Total Sources:** 20
**Categories:** 5 (Hacker News, Tech, AI, Research, Community)
**Tools:** 3 (get_ai_news, search_news, list_sources)

---

## 🗂️ Sources by Category

### Hacker News (2 sources)
Community-driven tech news and discussions

| Source | URL | Description |
|--------|-----|-------------|
| `hackernews` | https://hnrss.org/newest | Latest posts from Hacker News |
| `hackernewsFrontPage` | https://hnrss.org/frontpage | Front page stories only |

**Usage Example:**
```
Get AI news from Hacker News
```

---

### Tech News (6 sources)
Major technology news publications

| Source | URL | Description |
|--------|-----|-------------|
| `techcrunch` | https://techcrunch.com/feed/ | Startup & tech industry news |
| `arstechnica` | https://feeds.arstechnica.com/arstechnica/index | Technology analysis & reviews |
| `theverge` | https://www.theverge.com/rss/index.xml | Consumer tech & culture |
| `wired` | https://www.wired.com/feed/rss | Technology, science, culture |
| `engadget` | https://www.engadget.com/rss.xml | Consumer electronics news |
| `zdnet` | https://www.zdnet.com/news/rss.xml | Enterprise technology |

**Usage Example:**
```
Get AI news from tech publications
```

---

### AI Publications (6 sources)
AI-focused news and company blogs

| Source | URL | Description |
|--------|-----|-------------|
| `mitaitech` | https://www.technologyreview.com/feed/ | MIT Technology Review |
| `venturebeat` | https://venturebeat.com/feed/ | AI & tech transformation |
| `aitrends` | https://www.aitrends.com/feed/ | AI industry news |
| `google` | https://blog.google/technology/ai/rss/ | Google AI blog |
| `nvidia` | https://blogs.nvidia.com/feed/ | NVIDIA blog (AI/GPUs) |
| `microsoft` | https://blogs.microsoft.com/ai/feed/ | Microsoft AI blog |

**Usage Example:**
```
Get news from AI-specific sources
Search for "GPT-4" in AI publications
```

---

### Research (3 sources)
Academic papers and research preprints

| Source | URL | Description |
|--------|-----|-------------|
| `arxiv` | https://rss.arxiv.org/rss/cs.AI | arXiv AI papers |
| `arxivML` | https://rss.arxiv.org/rss/cs.LG | arXiv Machine Learning |
| `arxivCL` | https://rss.arxiv.org/rss/cs.CL | arXiv Computational Linguistics |

**Usage Example:**
```
Get AI news from research sources
Search for "transformer" in research papers
```

---

### Community (3 sources)
Developer communities and blog aggregators

| Source | URL | Description |
|--------|-----|-------------|
| `devto` | https://dev.to/feed | Developer community platform |
| `medium` | https://medium.com/feed/tag/artificial-intelligence | Medium AI articles |
| `mediumML` | https://medium.com/feed/tag/machine-learning | Medium ML articles |

**Usage Example:**
```
Get AI news from developer communities
```

---

## 🎯 Usage Patterns

### By Category

Use the `category` parameter to fetch from predefined groups:

```javascript
// Get news from all Hacker News sources
{
  category: "hackernews",
  limit: 10
}

// Get news from tech publications
{
  category: "tech",
  limit: 5
}

// Get news from AI-specific sources
{
  category: "ai",
  limit: 10
}

// Get news from research papers
{
  category: "research",
  limit: 5
}

// Get news from developer communities
{
  category: "community",
  limit: 10
}

// Get news from ALL sources (default)
{
  category: "all",
  limit: 10
}
```

### By Specific Sources

Use the `sources` array to select specific feeds:

```javascript
// Get news from specific sources only
{
  sources: ["techcrunch", "venturebeat", "nvidia"],
  limit: 10
}

// Research-focused mix
{
  sources: ["arxiv", "arxivML", "mitaitech"],
  limit: 5
}

// Company blogs only
{
  sources: ["google", "nvidia", "microsoft"],
  limit: 10
}
```

---

## 📝 Claude Desktop Examples

### General Queries

```
Get me the latest AI news
Show me AI news from tech publications
What's new in AI research?
Get news from Google and NVIDIA blogs
```

### Category-Specific

```
Get AI news from Hacker News
Show me 5 AI stories from tech sites
What are the latest research papers on AI?
Get AI news from developer communities
```

### Keyword Search

```
Search for "GPT-4" across all sources
Find news about "ChatGPT" in AI publications
Look for "transformer" in research papers
Search for "stable diffusion" in tech news
```

### Advanced

```
Get 15 AI news items from tech and AI publications
Search for "machine learning" in research sources only
Find "neural network" news from arxiv and Medium
Get the latest from TechCrunch and VentureBeat
```

---

## 🔍 Search Keywords

The server automatically filters for AI-related content using these keywords:

**Core AI Terms:**
- ai, artificial intelligence
- machine learning, ml
- deep learning
- neural network, neural

**Models & Architectures:**
- llm, gpt, chatgpt
- claude, gemini
- transformer
- diffusion, stable diffusion

**Companies & Products:**
- openai
- anthropic
- midjourney, dall-e
- copilot

**Concepts:**
- generative
- nlp (natural language processing)
- computer vision
- reinforcement learning
- training, inference
- prompt, embedding

---

## 🎨 Source Selection Strategy

### For Latest News
Use: `category: "all"` (checks all 20 sources)

### For High-Quality Curated Content
Use: `category: "hackernews"` or specific sources like `["techcrunch", "arstechnica"]`

### For Research Updates
Use: `category: "research"` or `sources: ["arxiv", "arxivML"]`

### For Industry Insights
Use: `category: "ai"` or `sources: ["google", "nvidia", "microsoft"]`

### For Community Perspectives
Use: `category: "community"` or `sources: ["devto", "medium"]`

---

## ⚡ Performance Notes

- **All sources:** ~5-15 seconds (fetches 20 feeds in parallel)
- **Single category:** ~2-5 seconds (6 feeds max)
- **Specific sources:** ~1-3 seconds (depends on number)
- **Hacker News only:** ~1-2 seconds (2 feeds)

The server fetches all feeds in parallel for maximum performance.

---

## 🛠️ Troubleshooting

### Feed Not Loading

Some feeds may be temporarily unavailable. The server:
- Logs errors to stderr
- Continues with other feeds
- Returns results from working feeds

### No Results

If filtering returns no results:
- Try broader categories (`all` instead of `hackernews`)
- Use search_news with specific keywords
- Increase the limit parameter
- Check if feeds are returning data

### Specific Feed Issues

To test a specific feed:
```javascript
{
  sources: ["techcrunch"],
  limit: 5
}
```

---

## 📈 Adding New Sources

Want to add more sources? Edit `src/index.ts`:

1. Add to `FEEDS` object:
```typescript
const FEEDS = {
  // ... existing feeds
  mynewsource: "https://example.com/feed.rss",
};
```

2. Add to appropriate category in `FEED_CATEGORIES`:
```typescript
const FEED_CATEGORIES = {
  // ... existing categories
  tech: [..., "mynewsource"],
};
```

3. Rebuild: `npm run build`

---

## 📊 Source Statistics

| Category | Count | Avg Items/Feed | Update Frequency |
|----------|-------|----------------|------------------|
| Hacker News | 2 | 50-100 | Real-time |
| Tech | 6 | 20-50 | Hourly |
| AI | 6 | 10-30 | Daily |
| Research | 3 | 25-50 | Daily |
| Community | 3 | 50-100 | Real-time |

**Total potential items:** ~1000+ per fetch (before AI filtering)

---

## 🎓 Best Practices

1. **Start broad, then narrow:** Use `category: "all"` first, then specific sources
2. **Use appropriate limits:** Higher limits with specific sources, lower with "all"
3. **Combine strategically:** Mix research + company blogs for comprehensive view
4. **Search for specifics:** Use `search_news` for targeted queries
5. **Check sources:** Use `list_sources` to see all available options

---

## 🔗 Quick Reference

**List all sources:**
```
List all available news sources
```

**Get AI news (default = all sources):**
```
Get AI news
```

**Search across sources:**
```
Search for "ChatGPT" in tech news
```

**Specific category:**
```
Get AI news from research sources
```

**Specific sources:**
```
Get news from TechCrunch and VentureBeat
```
