import { afterEach, describe, expect, it } from 'vitest';
import { t } from './i18n';
import { en } from './en';
import { formatDateTime, formatList, formatOrdinal, formatSeconds } from './format';
import { readLocale, setLocale, useLocale } from './locale';
import { zhCN } from './zh-CN';

afterEach(() => {
  useLocale.setState('en-US');
  localStorage.clear();
});

describe('UI locale', () => {
  it('honours a saved choice over the first supported browser language', () => {
    expect(readLocale(['fr-FR', 'zh-Hans-SG', 'en-GB'])).toBe('zh-CN');
    expect(readLocale(['en-GB', 'zh-CN'])).toBe('en-US');
    setLocale('en-US');
    expect(readLocale(['zh-CN'])).toBe('en-US');
  });

  it('ignores invalid saved preferences and falls back to English for traditional Chinese', () => {
    localStorage.setItem('openlogs.locale', 'unsupported');
    expect(readLocale(['zh-TW', 'zh-Hant', 'fr-FR'])).toBe('en-US');
    expect(readLocale(['zh-SG'])).toBe('zh-CN');
  });

  it('updates dates, ordinals, separators and count messages after a language change', () => {
    const timestamp = Date.UTC(2026, 9, 7, 18, 58);
    expect(formatDateTime(timestamp)).toBe('Oct 7, 2026 · 18:58');
    setLocale('zh-CN');
    expect(formatDateTime(timestamp)).toBe('2026年10月7日 · 18:58');
    expect(formatOrdinal(22)).toBe('第22');
    expect(formatList(['甲', '乙', '丙'])).toBe('甲、乙和丙');
    expect(formatSeconds(2500)).toBe('2.5 秒');
    expect(t('pulls.count', { count: 1 })).toBe('1 次战斗');
    expect(t('pulls.count', { count: 1234 })).toBe('1,234 次战斗');
    setLocale('en-US');
    expect(formatDateTime(timestamp)).toBe('Oct 7, 2026 · 18:58');
    expect(formatOrdinal(22)).toBe('22nd');
  });

  it('preserves interpolation parameters in every Chinese message', () => {
    const params = (text: string) => new Set(Array.from(text.matchAll(/\{(\w+)\}/g), ([, name]) => name));
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      const english = en[key];
      expect(params(zhCN[key]), key).toEqual(params(typeof english === 'string' ? english : Object.values(english).join(' ')));
    }
  });
});

describe('t', () => {
  it('interpolates parameters and leaves unknown placeholders visible', () => {
    expect(t('start.indexing', { file: 'WoWCombatLog-100726_185823.txt' })).toBe('Indexing WoWCombatLog-100726_185823.txt…');
    expect(t('start.indexing')).toBe('Indexing {file}…');
  });

  it('chooses the plural form from count', () => {
    expect(t('pulls.count', { count: 1 })).toBe('1 pull');
    expect(t('pulls.count', { count: 3 })).toBe('3 pulls');
  });

  it('groups numeric counts but leaves other numbers raw', () => {
    expect(t('fight.players', { count: 1_234 })).toBe('1,234 players');
    expect(t('overview.unknownSpell', { id: 1300001 })).toBe('Spell 1300001');
  });
});
