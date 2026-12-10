import { en } from './en';
import { type Locale, useLocale } from './locale';
import { zhCN } from './zh-CN';

export type MessageKey = keyof typeof en;
type Params = Record<string, string | number>;
type Entry = string | Readonly<Partial<Record<Intl.LDMLPluralRule, string>>>;

const languages = {
  'en-US': { messages: en, plurals: new Intl.PluralRules('en-US'), counts: new Intl.NumberFormat('en-US') },
  'zh-CN': { messages: zhCN, plurals: new Intl.PluralRules('zh-CN'), counts: new Intl.NumberFormat('zh-CN') },
} satisfies Record<Locale, { messages: Record<MessageKey, Entry>; plurals: Intl.PluralRules; counts: Intl.NumberFormat }>;

export function t(key: MessageKey, params: Params = {}): string {
  const { messages, plurals, counts } = languages[useLocale.getState()];
  const entry: Entry = messages[key];
  const template = typeof entry === 'string' ? entry : (entry[plurals.select(Number(params.count ?? 0))] ?? entry.other ?? key);
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    if (!(name in params)) return placeholder;
    const value = params[name];
    return name === 'count' && typeof value === 'number' ? counts.format(value) : String(value);
  });
}
