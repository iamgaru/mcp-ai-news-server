# Version 2.1 Update Summary

## 🎉 Scheduled Notifications & Email Digests

Your MCP AI News Server now delivers news automatically!

---

## 📊 What's New

### Automated Delivery
- **⏰ Scheduled Digests**: Set it and forget it - get news at your preferred time
- **🔔 Desktop Notifications**: Native system notifications
- **📧 Email Digests**: Beautiful HTML emails with latest AI news
- **🌏 Timezone Support**: Default to Australia/Sydney (GMT+11)

---

## 🆕 New Features

### 1. Scheduled Digests

**Automatic daily/weekly delivery:**
- Cron-based scheduling (8 AM daily by default)
- Configurable timezone (Australia/Sydney default)
- Choose news category and limit
- Runs in background - always on!

**Setup:**
```
Configure schedule for 8 AM daily in Australia/Sydney
```

### 2. Desktop Notifications

**Native system notifications:**
- Works on macOS, Windows, Linux
- Configurable title and sound
- Shows news count
- No email needed!

**Setup:**
```
Enable desktop notifications
```

### 3. Email Digests

**Professional HTML emails:**
- Beautiful formatting
- Direct article links
- Source attribution
- Mobile-responsive
- Works with Gmail, Outlook, any SMTP

**Setup:**
```
Configure email notifications with:
  to: your-email@gmail.com
  from: your-email@gmail.com
Enable email notifications
```

### 4. On-Demand Delivery

**Send anytime:**
```
Send me a digest now
```

No need to wait for the schedule!

---

## 🛠️ New Tools (4 Added)

| Tool | Purpose |
|------|---------|
| `configure_schedule` | Set up automated delivery |
| `configure_notifications` | Configure email/desktop |
| `send_digest_now` | Send immediately |
| `get_config` | View current settings |

**Total tools now: 7** (was 3)

---

## 📁 New Files

**Documentation:**
- `NOTIFICATIONS.md` - Complete notification guide
- `config.example.json` - Example configuration
- `UPDATE_V2.1.md` - This file

**Code:**
- `src/config.ts` - Configuration manager
- `src/notifications.ts` - Notification service
- `test-notifications.js` - Test script

**Configuration:**
- `config.json` - Your settings (created on first use)

---

## ⚡ Quick Setup

### Option 1: Desktop Only (Easiest)

```
1. Enable desktop notifications
2. Configure schedule for 8 AM daily
3. Send me a test digest
```

Done! You'll get notifications every morning at 8 AM.

### Option 2: Email Digests

1. **Get Gmail App Password:**
   - Google Account → Security → 2-Step Verification → App passwords
   - Generate for "Mail"

2. **Configure in Claude:**
```
Configure email notifications:
  enabled: true
  to: your-email@gmail.com
  from: your-email@gmail.com
  smtp user: your-email@gmail.com
  smtp password: your-16-char-app-password
```

3. **Test it:**
```
Send digest now via email
```

---

## 🎯 Usage Examples

### Daily Morning Digest
```
Configure schedule:
  enabled: true
  time: 7 AM daily
  timezone: Australia/Sydney
  category: all
  limit: 15
```

### Twice Daily Updates
```json
{
  "schedule": {
    "cronExpression": "0 8,18 * * *"
  }
}
```

### Weekday Research Updates
```json
{
  "schedule": {
    "cronExpression": "0 9 * * 1-5"
  },
  "digest": {
    "category": "research",
    "limit": 5
  }
}
```

---

## 📧 What The Email Looks Like

**Subject:** Your Daily AI News Digest

**Content:**
- Professional header with date
- Each article in styled box:
  - Title
  - Source (TechCrunch, arXiv, etc.)
  - Publication date
  - Direct link
- Clean, mobile-responsive design
- Looks great on all devices!

---

## 🔔 Desktop Notification Example

```
┌─────────────────────────────────┐
│ 🤖 AI News Digest              │
├─────────────────────────────────┤
│ Found 10 AI news items.         │
│ Check your email or Claude      │
│ Desktop for details.            │
└─────────────────────────────────┘
```

---

## ⏰ Schedule Examples

| Expression | Meaning |
|------------|---------|
| `0 8 * * *` | 8 AM daily |
| `0 */6 * * *` | Every 6 hours |
| `0 9 * * 1` | Monday 9 AM |
| `0 8,18 * * *` | 8 AM & 6 PM |
| `30 7 * * 1-5` | Weekdays 7:30 AM |

[Cron generator](https://crontab.guru/)

---

## 🌏 Timezones

**Australian:**
- `Australia/Sydney` (GMT+11/+10) - **Default**
- `Australia/Melbourne` (same as Sydney)
- `Australia/Brisbane` (GMT+10, no DST)
- `Australia/Perth` (GMT+8)

**Others:**
- `America/New_York`
- `Europe/London`
- `Asia/Tokyo`

---

## 🧪 Testing

### Test Desktop Notification
```bash
npm run test:notifications
```

### Test via Claude
```
Send me a digest now
```

### Test Email
```
Send digest now via email
```

---

## 📊 Version Comparison

| Feature | v2.0 | v2.1 |
|---------|------|------|
| News sources | 20 | 20 |
| Tools | 3 | **7** |
| Scheduling | ❌ | **✅** |
| Desktop notifications | ❌ | **✅** |
| Email digests | ❌ | **✅** |
| Timezone support | ❌ | **✅** |
| On-demand delivery | ❌ | **✅** |

---

## 🎓 Common Use Cases

### 1. Morning Briefing
- **Schedule:** 7 AM daily
- **Category:** All sources
- **Delivery:** Desktop + Email
- **Limit:** 15 items

### 2. Research Updates
- **Schedule:** Monday 9 AM
- **Category:** Research (arXiv)
- **Delivery:** Email only
- **Limit:** 10 papers

### 3. Tech News Twice Daily
- **Schedule:** 8 AM & 6 PM
- **Category:** Tech
- **Delivery:** Desktop
- **Limit:** 10 items

### 4. Company News
- **Schedule:** Daily 9 AM
- **Sources:** google, nvidia, microsoft
- **Delivery:** Email
- **Limit:** 5 items

---

## 💡 Pro Tips

1. **Start with desktop** - Easier than email setup
2. **Test first** - Use `send_digest_now` before enabling schedule
3. **Choose optimal time** - When you actually read news
4. **Right category** - Use "ai" for focused, "all" for comprehensive
5. **Limit wisely** - 10-15 items is sweet spot
6. **Email looks great** - Don't be afraid to use it!

---

## 📱 Mobile

Emails are **mobile-responsive**:
- Looks great on phones
- Clickable links work perfectly
- Easy to read and scan
- Professional appearance

---

## 🔒 Security

- **App passwords** - Never use main password
- **Config not committed** - `.gitignore` protects secrets
- **TLS/SSL** - Encrypted email sending
- **Local only** - All data stays on your machine

---

## 🐛 Troubleshooting

### No Desktop Notification?
- Check System Preferences/Settings
- Allow notifications for Terminal/node
- Test with `npm run test:notifications`

### Email Not Sending?
- Use App Password, not regular password
- Check SMTP host and port
- Try port 465 with `secure: true`

### Scheduler Not Running?
- Check `get_config` - is enabled: true?
- Verify cron expression at crontab.guru
- Look for "Scheduler initialized" in logs

See [NOTIFICATIONS.md](./NOTIFICATIONS.md) for detailed troubleshooting.

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| [NOTIFICATIONS.md](./NOTIFICATIONS.md) | Complete notification guide |
| [README.md](./README.md) | Main documentation |
| [CHANGELOG.md](./CHANGELOG.md) | Version history |
| [config.example.json](./config.example.json) | Example config |

---

## 🎯 Next Steps

1. **Try it:**
   ```bash
   npm run build
   npm run test:notifications
   ```

2. **Enable desktop:**
   ```
   Enable desktop notifications
   Send me a test digest
   ```

3. **Set schedule:**
   ```
   Configure schedule for 8 AM daily
   ```

4. **(Optional) Setup email:**
   - Get Gmail App Password
   - Configure email settings
   - Test with `send digest via email`

---

## ❓ FAQ

**Q: Do I need to keep Claude Desktop open?**
A: No! Server runs independently.

**Q: Can I change times without disabling?**
A: Yes! Just update the schedule.

**Q: What if no AI news found?**
A: You'll still get notification showing 0 items.

**Q: Can I use multiple emails?**
A: One recipient currently. Use email forwarding.

**Q: Does it work offline?**
A: No, needs internet to fetch news and send emails.

---

## 🎊 Summary

**Before (v2.0):**
- Manual news checking only
- No automation
- No notifications

**Now (v2.1):**
- ✅ Automated daily delivery
- ✅ Desktop notifications
- ✅ Email digests
- ✅ Timezone support
- ✅ On-demand sending
- ✅ Full configuration

**Never miss AI news again!** 🚀

---

**Version 2.1.0** - Automated News Delivery is Here! 📰🔔📧
