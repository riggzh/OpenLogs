import { afterEach, describe, expect, it, vi } from 'vitest';
import { en } from './en';
import { formatDateTime, formatList, formatOrdinal, formatSeconds, formatAmount } from './format';
import { followSystemLanguage, getLocale, readLanguage, resolveLocale, setLanguage, t, tAround, type MessageKey } from './i18n';
import { zhCN } from './zh-CN';

describe('language', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    setLanguage('system');
    localStorage.removeItem('openlogs.language');
  });

  it('keeps every translation and placeholder in sync', () => {
    expect(Object.keys(zhCN).sort()).toEqual(Object.keys(en).sort());
    const slots = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en) as MessageKey[]) {
      const original = en[key];
      expect(zhCN[key].trim(), key).not.toBe('');
      expect(slots(zhCN[key]), key).toEqual(slots(typeof original === 'string' ? original : original.other));
    }
  });

  it('resolves system choices, invalid storage and explicit overrides', () => {
    localStorage.setItem('openlogs.language', 'bad');
    expect(readLanguage()).toBe('system');
    expect(resolveLocale('system', 'zh-Hans-CN')).toBe('zh-CN');
    expect(resolveLocale('system', 'fr-FR')).toBe('en-US');
    expect(resolveLocale('en-US', 'zh-CN')).toBe('en-US');
    setLanguage('zh-CN');
    expect(readLanguage()).toBe('zh-CN');
  });

  it('updates cached formatters without reloading', () => {
    setLanguage('zh-CN');
    expect(t('pulls.count', { count: 1234 })).toBe('1,234 场战斗');
    expect(tAround('start.indexing', 'file')).toEqual(['正在为 ', ' 建立索引…']);
    expect(formatList(['甲', '乙', '丙'])).toBe('甲、乙和丙');
    expect(formatOrdinal(2)).toBe('第2');
    expect(formatSeconds(1234)).toBe('1.2 秒');
    expect(formatAmount(125000)).toBe('12.5万');
    expect(formatDateTime(Date.UTC(2026, 9, 7, 18, 58))).toBe('2026年10月7日 · 18:58');
    setLanguage('en-US');
    expect(formatOrdinal(2)).toBe('2nd');
    expect(formatSeconds(1234)).toBe('1.2 s');
    expect(formatAmount(125000)).toBe('125k');
  });

  it('only reacts to system changes when following the system', () => {
    const system = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const stop = followSystemLanguage();
    try {
      system.mockReturnValue('zh-CN');
      window.dispatchEvent(new Event('languagechange'));
      expect(getLocale()).toBe('zh-CN');
      setLanguage('en-US');
      window.dispatchEvent(new Event('languagechange'));
      expect(getLocale()).toBe('en-US');
    } finally { stop(); }
  });
});
