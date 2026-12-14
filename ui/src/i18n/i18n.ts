import { readStored, writeStored } from '../storage';
import { en } from './en';
import { zhCN } from './zh-CN';

export type MessageKey = keyof typeof en;
type Params = Record<string, string | number>;
type Locale = 'en-US' | 'zh-CN';
export type Language = Locale | 'system';
const chinese: Partial<Record<MessageKey, string>> = zhCN;
const listeners = new Set<() => void>();
const englishPlurals = new Intl.PluralRules('en-US');

export function readLanguage(): Language {
  const saved = readStored('language');
  return saved === 'en-US' || saved === 'zh-CN' ? saved : 'system';
}

export function resolveLocale(language: Language, system = globalThis.navigator?.language ?? ''): Locale {
  if (language !== 'system') return language;
  return /^zh(?:-|_|$)/i.test(system) ? 'zh-CN' : 'en-US';
}

let preference = readLanguage();
export let locale = resolveLocale(preference);
let countFormat = new Intl.NumberFormat(locale);
export const getLocale = () => locale;
export const getLanguage = () => preference;

export function onLocaleChange(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function applyLanguage(next: Language) {
  const resolved = resolveLocale(next);
  if (typeof document !== 'undefined') document.documentElement.lang = resolved;
  if (preference === next && locale === resolved) return;
  preference = next;
  locale = resolved;
  countFormat = new Intl.NumberFormat(locale);
  listeners.forEach((listener) => listener());
}

export function setLanguage(next: Language) {
  writeStored('language', next);
  applyLanguage(next);
}

export function followSystemLanguage() {
  const sync = () => applyLanguage(preference);
  sync();
  window.addEventListener('languagechange', sync);
  return () => window.removeEventListener('languagechange', sync);
}

function englishTemplate(key: MessageKey, count: number): string {
  const value: string | Partial<Record<Intl.LDMLPluralRule, string>> = en[key];
  return typeof value === 'string' ? value : value[englishPlurals.select(count)] ?? value.other ?? key;
}

export function t(key: MessageKey, params: Params = {}): string {
  const translated = locale === 'zh-CN' ? chinese[key] : undefined;
  const template = translated ?? englishTemplate(key, Number(params.count ?? 0));
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => {
    if (!(name in params)) return placeholder;
    const value = params[name];
    return name === 'count' && typeof value === 'number' ? countFormat.format(value) : String(value);
  });
}

/** The message split at its `{slot}` placeholder, for putting a control in that place. */
export function tAround(key: MessageKey, slot: string, params: Params = {}): [string, string] {
  const [before = '', after = ''] = t(key, params).split(`{${slot}}`);
  return [before, after];
}
