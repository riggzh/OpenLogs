import { useEffect } from 'react';
import { LiveNotice } from './components/chrome/LiveNotice';
import { UpdateNotice } from './components/chrome/UpdateNotice';
import { FightView } from './components/FightView';
import { SettingsDialog } from './components/SettingsDialog';
import { StartPage } from './components/StartPage';
import { useAutoScale } from './hooks/useAutoScale';
import { useLogDrop } from './hooks/useLogDrop';
import { useUpdateCheck } from './hooks/useUpdateCheck';
import { useZoomGestures } from './hooks/useZoomGestures';
import { t } from './i18n/i18n';
import { useLocale } from './i18n/locale';
import { useApp } from './store';
import { applyTheme, followSystemScheme } from './theme';
import { applyUiScale, effectiveScale } from './uiScale';

export function App() {
  const locale = useLocale();
  const refreshRecent = useApp((s) => s.refreshRecent);
  const openLog = useApp((s) => s.openLog);
  const error = useApp((s) => s.error);
  const dismissError = useApp((s) => s.dismissError);
  const view = useApp((s) => s.view);
  const settingsOpen = useApp((s) => s.settingsOpen);
  const dragOver = useLogDrop(openLog);
  const theme = useApp((s) => s.theme);
  const themeMode = useApp((s) => s.themeMode);
  const uiSize = useApp((s) => s.uiSize);
  const auto = useAutoScale();
  useZoomGestures();
  useUpdateCheck();

  useEffect(() => {
    void refreshRecent();
    const dropLogsDeletedMeanwhile = () => void refreshRecent();
    window.addEventListener('focus', dropLogsDeletedMeanwhile);
    return () => window.removeEventListener('focus', dropLogsDeletedMeanwhile);
  }, [refreshRecent]);

  useEffect(() => {
    applyTheme(theme, themeMode);
    if (themeMode !== 'system') return;
    return followSystemScheme(() => applyTheme(theme, themeMode));
  }, [theme, themeMode]);

  useEffect(() => {
    applyUiScale(effectiveScale(auto, uiSize));
  }, [auto, uiSize]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    function mouseBack(event: MouseEvent) {
      if (event.button !== 3) return;
      const state = useApp.getState();
      if (!state.settingsOpen && state.view.kind === 'start') return;
      // Suppress browser navigation when the app has a layer to go back from.
      event.preventDefault();
      if (event.type !== 'mouseup') return;
      if (state.settingsOpen) state.closeSettings();
      else if (state.comparison !== null) void state.closeComparison();
      else if (state.details.length > 0) void state.back();
      else state.backToPulls();
    }

    window.addEventListener('mousedown', mouseBack, true);
    window.addEventListener('mouseup', mouseBack, true);
    return () => {
      window.removeEventListener('mousedown', mouseBack, true);
      window.removeEventListener('mouseup', mouseBack, true);
    };
  }, []);

  return (
    <>
      {error && (
        <div role="alert" className="error-banner ui-scaled">
          <span>{error}</span>
          <button type="button" className="btn" onClick={dismissError}>
            {t('error.dismiss')}
          </button>
        </div>
      )}
      {view.kind === 'start' ? <StartPage dragOver={dragOver} /> : <FightView />}
      <LiveNotice />
      <UpdateNotice />
      {settingsOpen && <SettingsDialog />}
    </>
  );
}
