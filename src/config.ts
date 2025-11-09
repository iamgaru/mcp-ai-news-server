import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import type { EmailConfig, DesktopNotificationConfig } from './notifications.js';

export interface ScheduleConfig {
  enabled: boolean;
  cronExpression: string;
  timezone: string;
}

export interface DigestConfig {
  category: string;
  limit: number;
  sources: string[];
}

export interface Config {
  schedule: ScheduleConfig;
  notifications: {
    desktop: DesktopNotificationConfig;
    email: EmailConfig;
  };
  digest: DigestConfig;
}

const DEFAULT_CONFIG: Config = {
  schedule: {
    enabled: false,
    cronExpression: '0 8 * * *', // 8 AM daily
    timezone: 'Australia/Sydney', // GMT+11 (Australian Eastern)
  },
  notifications: {
    desktop: {
      enabled: true,
      title: 'AI News Digest',
      sound: true,
    },
    email: {
      enabled: false,
      to: '',
      from: '',
      subject: 'Your Daily AI News Digest',
      smtp: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: '',
          pass: '',
        },
      },
    },
  },
  digest: {
    category: 'all',
    limit: 10,
    sources: [],
  },
};

export class ConfigManager {
  private configPath: string;
  private config: Config;

  constructor(configPath?: string) {
    this.configPath = configPath || join(process.cwd(), 'config.json');
    this.config = this.loadConfig();
  }

  private loadConfig(): Config {
    try {
      if (existsSync(this.configPath)) {
        const data = readFileSync(this.configPath, 'utf-8');
        const loaded = JSON.parse(data);
        return { ...DEFAULT_CONFIG, ...loaded };
      }
    } catch (error) {
      console.error('Warning: Could not load config, using defaults:', error);
    }
    return { ...DEFAULT_CONFIG };
  }

  saveConfig(config?: Config): void {
    const toSave = config || this.config;
    try {
      writeFileSync(this.configPath, JSON.stringify(toSave, null, 2), 'utf-8');
      this.config = toSave;
      console.error('✅ Configuration saved to', this.configPath);
    } catch (error) {
      console.error('❌ Failed to save configuration:', error);
      throw error;
    }
  }

  getConfig(): Config {
    return { ...this.config };
  }

  updateSchedule(schedule: Partial<ScheduleConfig>): void {
    this.config.schedule = { ...this.config.schedule, ...schedule };
    this.saveConfig();
  }

  updateDesktopNotifications(desktop: Partial<DesktopNotificationConfig>): void {
    this.config.notifications.desktop = {
      ...this.config.notifications.desktop,
      ...desktop,
    };
    this.saveConfig();
  }

  updateEmailNotifications(email: Partial<EmailConfig>): void {
    this.config.notifications.email = {
      ...this.config.notifications.email,
      ...email,
    };
    this.saveConfig();
  }

  updateDigestSettings(digest: Partial<DigestConfig>): void {
    this.config.digest = { ...this.config.digest, ...digest };
    this.saveConfig();
  }

  isScheduleEnabled(): boolean {
    return this.config.schedule.enabled;
  }

  isDesktopNotificationEnabled(): boolean {
    return this.config.notifications.desktop.enabled;
  }

  isEmailNotificationEnabled(): boolean {
    return this.config.notifications.email.enabled;
  }

  getCronExpression(): string {
    return this.config.schedule.cronExpression;
  }

  getTimezone(): string {
    return this.config.schedule.timezone;
  }
}
