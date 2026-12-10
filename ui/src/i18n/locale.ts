import { create } from 'zustand';
import { readStored, writeStored } from '../storage';

export const LOCALE_NAMES = { 'en-US': 'English', 'zh-CN': '简体中文' } as const;
export type Locale = keyof typeof LOCALE_NAMES;

function isLocale(value: string | null): value is Locale {
  return value !== null && Object.hasOwn(LOCALE_NAMES, value);
}

export function readLocale(preferred = globalThis.navigator?.languages ?? []): Locale {
  const saved = readStored('locale');
  if (isLocale(saved)) return saved;
  for (const tag of preferred) {
    const parts = tag.toLowerCase().split('-');
    if (parts[0] === 'en') return 'en-US';
    if (parts[0] !== 'zh') continue;
    if (parts[1] === 'hans') return 'zh-CN';
    if (!['hant', 'tw', 'hk', 'mo'].includes(parts[1])) return 'zh-CN';
  }
  return 'en-US';
}

export const useLocale = create<Locale>(() => readLocale());

export function setLocale(value: string): void {
  if (!isLocale(value)) return;
  writeStored('locale', value);
  useLocale.setState(value);
}
