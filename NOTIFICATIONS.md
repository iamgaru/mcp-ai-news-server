# Notifications & Scheduling Guide

Complete guide to setting up scheduled notifications and email digests for your AI news.

---

## 🎯 Overview

The MCP AI News Server now supports:
- **Scheduled Digests**: Automatic daily/weekly news summaries
- **Desktop Notifications**: System notifications with news count
- **Email Digests**: Beautiful HTML emails with latest AI news
- **On-Demand Digests**: Send notifications anytime via Claude Desktop

---

## 🚀 Quick Start

### 1. Enable Desktop Notifications Only

```
Configure notifications with desktop enabled
```

Claude will understand and enable desktop notifications.

### 2. Set Up Daily Digest

```
Configure schedule for 8 AM daily in Australia/Sydney timezone
```

### 3. Test It

```
Send me a digest now
```

You'll get a desktop notification immediately!

---

## 📋 Configuration

### Via Claude Desktop (Recommended)

**Check current settings:**
```
What are my notification settings?
Get current configuration
```

**Enable scheduled digest:**
```
Enable daily digest at 8 AM Australian time
Configure schedule: enabled true, time 8 AM, timezone Australia/Sydney
```

**Configure notifications:**
```
Enable desktop notifications
Disable email notifications
Set notification title to "My AI News"
```

### Via config.json File

Create or edit `config.json` in the project root:

```json
{
  "schedule": {
    "enabled": true,
    "cronExpression": "0 8 * * *",
    "timezone": "Australia/Sydney"
  },
  "notifications": {
    "desktop": {
      "enabled": true,
      "title": "AI News Digest",
      "sound": true
    },
    "email": {
      "enabled": false,
      "to": "your-email@example.com",
      "from": "ai-news@yourdomain.com",
      "subject": "Your Daily AI News Digest",
      "smtp": {
        "host": "smtp.gmail.com",
        "port": 587,
        "secure": false,
        "auth": {
          "user": "your-email@gmail.com",
          "pass": "your-app-password"
        }
      }
    }
  },
  "digest": {
    "category": "all",
    "limit": 10,
    "sources": []
  }
}
```

---

## ⏰ Scheduling

### Cron Expression Format

| Expression | Meaning |
|------------|---------|
| `0 8 * * *` | Every day at 8:00 AM |
| `0 */6 * * *` | Every 6 hours |
| `0 9 * * 1` | Every Monday at 9:00 AM |
| `0 8,18 * * *` | Twice daily at 8 AM and 6 PM |
| `30 7 * * 1-5` | Weekdays at 7:30 AM |

### Cron Format

```
* * * * *
│ │ │ │ │
│ │ │ │ └─ Day of week (0-7, Sunday is 0 or 7)
│ │ │ └─── Month (1-12)
│ │ └───── Day of month (1-31)
│ └─────── Hour (0-23)
└───────── Minute (0-59)
```

### Timezones

Common Australian timezones:
- `Australia/Sydney` - GMT+11 (AEDT) / GMT+10 (AEST)
- `Australia/Melbourne` - Same as Sydney
- `Australia/Brisbane` - GMT+10 (no DST)
- `Australia/Perth` - GMT+8
- `Australia/Adelaide` - GMT+10:30 / GMT+9:30

Other timezones:
- `America/New_York`
- `Europe/London`
- `Asia/Tokyo`
- `UTC`

[Full timezone list](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)

---

## 🖥️ Desktop Notifications

### Features
- Native system notifications (macOS, Windows, Linux)
- Configurable title and sound
- Shows count of AI news items
- Links to check email or Claude Desktop for details

### Configuration

**Via Claude:**
```
Enable desktop notifications
Set notification title to "Tech News Update"
Enable notification sound
```

**Via JSON:**
```json
{
  "notifications": {
    "desktop": {
      "enabled": true,
      "title": "AI News Digest",
      "sound": true
    }
  }
}
```

### Platform-Specific Notes

**macOS:**
- Notifications appear in Notification Center
- Can be configured in System Preferences
- Supports sound and badges

**Windows:**
- Notifications appear in Action Center
- Can be configured in Settings > System > Notifications

**Linux:**
- Uses notify-send or similar
- Behavior depends on desktop environment

---

## 📧 Email Notifications

### Setup for Gmail

1. **Enable 2-Factor Authentication** on your Google account

2. **Generate App Password:**
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"

3. **Configure:**

```json
{
  "notifications": {
    "email": {
      "enabled": true,
      "to": "your-email@gmail.com",
      "from": "your-email@gmail.com",
      "subject": "Your Daily AI News Digest",
      "smtp": {
        "host": "smtp.gmail.com",
        "port": 587,
        "secure": false,
        "auth": {
          "user": "your-email@gmail.com",
          "pass": "your-16-char-app-password"
        }
      }
    }
  }
}
```

### Setup for Other Providers

**Outlook/Office 365:**
```json
{
  "smtp": {
    "host": "smtp.office365.com",
    "port": 587,
    "secure": false,
    "auth": {
      "user": "your-email@outlook.com",
      "pass": "your-password"
    }
  }
}
```

**Custom SMTP:**
```json
{
  "smtp": {
    "host": "mail.yourdomain.com",
    "port": 587,
    "secure": false,
    "auth": {
      "user": "smtp-username",
      "pass": "smtp-password"
    }
  }
}
```

### Email Features

- **HTML formatted** with beautiful styling
- **Direct links** to each article
- **Source attribution** for each item
- **Publication dates** included
- **Mobile-responsive** design

---

## 🎯 Digest Settings

### Category Selection

Choose which sources to include in your digest:

```json
{
  "digest": {
    "category": "ai",  // all, hackernews, tech, ai, research, community
    "limit": 10
  }
}
```

### Specific Sources

Or choose exact sources:

```json
{
  "digest": {
    "category": "all",
    "limit": 15,
    "sources": ["techcrunch", "venturebeat", "google", "nvidia"]
  }
}
```

---

## 🛠️ Tools Available

### `configure_schedule`

Set up scheduled digest delivery.

**Parameters:**
- `enabled` (boolean): Enable/disable scheduler
- `cronExpression` (string): When to send (cron format)
- `timezone` (string): Your timezone
- `category` (string): News category
- `limit` (number): Number of items

**Example:**
```
Configure schedule:
  enabled: true
  time: 8 AM daily
  timezone: Australia/Sydney
  category: ai
  limit: 10
```

### `configure_notifications`

Configure notification methods.

**Parameters:**
- `desktop` (object): Desktop notification settings
- `email` (object): Email notification settings

**Example:**
```
Configure notifications:
  desktop enabled
  email disabled
```

### `send_digest_now`

Send a digest immediately (for testing or on-demand).

**Parameters:**
- `desktop` (boolean): Send desktop notification
- `email` (boolean): Send email

**Example:**
```
Send me a digest now with desktop notification
Send digest via email only
```

### `get_config`

View current configuration.

**Example:**
```
Show my current configuration
What are my notification settings?
```

---

## 📝 Examples

### Example 1: Daily Morning Digest

```
Configure schedule:
- Enabled: true
- Time: 7:30 AM daily
- Timezone: Australia/Sydney
- Category: all
- Limit: 15

Enable desktop and email notifications
```

### Example 2: Twice Daily Tech News

```json
{
  "schedule": {
    "enabled": true,
    "cronExpression": "0 8,18 * * *",
    "timezone": "Australia/Sydney"
  },
  "digest": {
    "category": "tech",
    "limit": 10
  }
}
```

### Example 3: Weekday Research Updates

```json
{
  "schedule": {
    "enabled": true,
    "cronExpression": "0 9 * * 1-5",
    "timezone": "Australia/Sydney"
  },
  "digest": {
    "category": "research",
    "limit": 5
  },
  "notifications": {
    "email": {
      "enabled": true
    }
  }
}
```

---

## 🧪 Testing

### Test Desktop Notifications

```bash
npm run test:notifications
```

Or via Claude:
```
Send me a test digest now
```

### Test Email

1. Configure email settings
2. Run:
```
Send digest now with email enabled
```

3. Check your inbox!

---

## 🐛 Troubleshooting

### Desktop Notifications Not Appearing

**macOS:**
- Check System Preferences → Notifications
- Ensure notifications are allowed for Terminal/node

**Windows:**
- Check Settings → System → Notifications
- Enable notifications for your terminal app

**Linux:**
- Install `libnotify-bin`: `sudo apt-get install libnotify-bin`
- Check your desktop environment settings

### Email Not Sending

**Gmail:**
- Verify 2FA is enabled
- Use App Password, not regular password
- Check "Less secure app access" is not needed with App Passwords

**SMTP Errors:**
- Verify host and port
- Check firewall isn't blocking port 587
- Try port 465 with `secure: true`

**Test SMTP settings:**
```
Configure email notifications
Send test digest via email
```

### Scheduler Not Running

1. Check if enabled:
```
Get current configuration
```

2. Verify cron expression:
```bash
# Test cron expression online: https://crontab.guru/
```

3. Check logs when starting server:
```bash
node build/index.js
# Look for: "✅ Scheduler initialized"
```

### Wrong Timezone

Verify timezone name is correct:
```
Configure schedule with timezone Australia/Sydney
```

Common mistake: Using `GMT+11` instead of `Australia/Sydney`

---

## 🔒 Security

### Email Credentials

**Never commit credentials to git!**

The `config.json` file is gitignored by default.

### App Passwords

Use app-specific passwords, never your main password.

### SMTP Security

- Use TLS/STARTTLS (port 587)
- Or SSL (port 465 with `secure: true`)
- Never use unencrypted SMTP (port 25)

---

## 💡 Tips

1. **Start simple**: Enable desktop notifications first
2. **Test first**: Use `send_digest_now` before enabling schedule
3. **Adjust timing**: Choose a time when you actually check news
4. **Category matters**: Use `ai` category for focused news
5. **Limit wisely**: 10-15 items is usually optimal
6. **Email formatting**: Emails look great on mobile and desktop

---

## 📊 What Gets Sent

Each digest includes:

- **News count**: Total AI-related items found
- **Article title**: Full headline
- **Source**: Which feed it came from
- **Link**: Direct to article
- **Publication date**: When it was published

**Desktop Notification:**
```
AI News Digest
Found 10 AI news items. Check your email or Claude Desktop for details.
```

**Email:**
- Beautiful HTML formatting
- Colored source boxes
- Clickable links
- Mobile-responsive
- Professional styling

---

## 🎓 Advanced

### Multiple Schedules

Want different schedules for different categories?

Currently, the server supports one schedule. For multiple schedules:
1. Run multiple instances with different configs
2. Or use external cron to call `send_digest_now` with different parameters

### Custom Email Templates

Modify `src/notifications.ts` → `generateEmailHTML()` method to customize the email appearance.

### Webhook Integration

Future feature - stay tuned!

---

## ❓ FAQ

**Q: Can I disable notifications temporarily?**
A: Yes! `Configure schedule with enabled false`

**Q: Can I change the time without disabling?**
A: Yes! `Configure schedule with time 9 AM`

**Q: What if no AI news is found?**
A: Digest will still be sent showing 0 items (configurable in future)

**Q: Can I send to multiple emails?**
A: Currently one recipient. Use email forwarding or distribution lists.

**Q: Does it work with Claude Desktop closed?**
A: Yes! The server runs independently and sends notifications even if Claude Desktop isn't open.

---

## 🔗 See Also

- [README.md](./README.md) - Main documentation
- [SOURCES.md](./SOURCES.md) - News sources guide
- [config.example.json](./config.example.json) - Example configuration

---

**Happy news reading!** 📰🤖
