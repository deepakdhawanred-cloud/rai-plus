import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Lock,
  Mic,
  RefreshCw,
  Settings,
  ShieldAlert,
} from 'lucide-react';
import type { MicPermissionState } from '../hooks/useReadingMicrophone';

interface MicrophonePermissionHelperProps {
  permissionState: MicPermissionState;
  onRetryMic: () => void;
}

interface BrowserMicGuide {
  browserName: string;
  settingsUrl: string | null;
  settingsLabel: string;
  addressBarSteps: string[];
  isWindows: boolean;
  isIos: boolean;
  isAndroid: boolean;
}

function detectBrowserMicGuide(): BrowserMicGuide {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://thecounsellorai.com';
  const encodedOrigin = encodeURIComponent(origin);

  const isWindows = /Windows/i.test(ua);
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isEdge = /Edg\//i.test(ua);
  const isBrave = Boolean((navigator as unknown as { brave?: unknown })?.brave);
  const isFirefox = /Firefox\//i.test(ua);
  const isSafari = /Safari\//i.test(ua) && !/Chrome|Chromium|Edg\//i.test(ua);

  if (isEdge) {
    return {
      browserName: 'Microsoft Edge',
      settingsUrl: `edge://settings/content/siteDetails?site=${encodedOrigin}`,
      settingsLabel: 'Copy Edge Site Mic Settings Link',
      addressBarSteps: [
        'Click the Lock (🔒) icon at the left of the address bar.',
        'Click "Permissions for this site" → find Microphone → select Allow.',
        'Click "Retry Mic Test" below.',
      ],
      isWindows,
      isIos,
      isAndroid,
    };
  }

  if (isBrave) {
    return {
      browserName: 'Brave',
      settingsUrl: `brave://settings/content/siteDetails?site=${encodedOrigin}`,
      settingsLabel: 'Copy Brave Site Mic Settings Link',
      addressBarSteps: [
        'Click the Tune / Lock icon to the left of the URL bar.',
        'Switch Microphone to Allow (or click Site Settings).',
        'Click "Retry Mic Test" below.',
      ],
      isWindows,
      isIos,
      isAndroid,
    };
  }

  if (isFirefox) {
    return {
      browserName: 'Firefox',
      settingsUrl: 'about:preferences#privacy',
      settingsLabel: 'Copy Firefox Privacy Settings Link',
      addressBarSteps: [
        'Click the Blocked Microphone / Lock icon in the address bar.',
        'Click the "×" next to "Blocked Temporarily / Permanently" under Use the Microphone.',
        'Click "Retry Mic Test" below and choose Allow.',
      ],
      isWindows,
      isIos,
      isAndroid,
    };
  }

  if (isSafari) {
    return {
      browserName: isIos ? 'Safari (iPhone / iPad)' : 'Safari (macOS)',
      settingsUrl: null,
      settingsLabel: '',
      addressBarSteps: isIos
        ? [
            'Tap "AA" or the Page Settings icon in the Safari address bar.',
            'Tap Website Settings → Microphone → select Allow.',
            'Tap "Retry Mic Test" below.',
          ]
        : [
            'In the top menu bar, open Safari → Settings for This Website.',
            'Change Microphone to Allow.',
            'Click "Retry Mic Test" below.',
          ],
      isWindows,
      isIos,
      isAndroid,
    };
  }

  return {
    browserName: isAndroid ? 'Chrome (Android)' : 'Google Chrome',
    settingsUrl: `chrome://settings/content/siteDetails?site=${encodedOrigin}`,
    settingsLabel: 'Copy Exact Chrome Site Settings Link',
    addressBarSteps: isAndroid
      ? [
          'Tap the Tune / Lock icon next to the URL at the top of Chrome.',
          'Tap Permissions → Microphone → toggle Allow.',
          'Tap "Retry Mic Test" below.',
        ]
      : [
          'Click the Tune / Lock (🔒) icon at the left of the browser address bar.',
          'Toggle Microphone to Allow (or open Site Settings → Microphone → Allow).',
          'Click "Retry Mic Test" below.',
        ],
    isWindows,
    isIos,
    isAndroid,
  };
}

export const MicrophonePermissionHelper: React.FC<MicrophonePermissionHelperProps> = ({
  permissionState,
  onRetryMic,
}) => {
  const guide = useMemo(() => detectBrowserMicGuide(), []);
  const [copied, setCopied] = useState(false);

  if (permissionState !== 'denied' && permissionState !== 'unavailable') {
    return null;
  }

  async function handleCopySettingsUrl() {
    if (!guide.settingsUrl) return;
    try {
      await navigator.clipboard.writeText(guide.settingsUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3500);
    } catch {
      // Fallback: select prompt so user can Ctrl+C immediately
      window.prompt(
        `Paste this exact ${guide.browserName} settings link into a new tab to allow Microphone:`,
        guide.settingsUrl,
      );
    }
  }

  return (
    <div
      data-testid="mic-permission-helper"
      className="rounded-xl border border-amber-300 bg-white p-4 shadow-xs space-y-3"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              How to Allow Microphone in {guide.browserName} (Exact Steps)
            </h4>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Browsers remember a previous “Block” choice until you flip Microphone to{' '}
              <strong>Allow</strong> in site settings.
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="retry-mic-permission-btn"
          onClick={onRetryMic}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#142B46] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3B5C] transition-colors shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Mic Test
        </button>
      </div>

      {/* Visual Address Bar Pointer */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-900 font-bold">
            <Lock className="h-3 w-3" />
            Site Settings
          </span>
          <span className="font-mono text-[11px] text-slate-500 truncate">
            {typeof window !== 'undefined' ? window.location.origin : 'https://thecounsellorai.com'}
          </span>
        </div>
        <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
          {guide.addressBarSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      {/* Direct Action Shortcuts */}
      <div className="flex flex-wrap items-center gap-2">
        {guide.settingsUrl && (
          <button
            type="button"
            data-testid="copy-browser-mic-settings-btn"
            onClick={() => void handleCopySettingsUrl()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-blue-100 transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                Copied! Paste in a new tab address bar → Set Microphone to Allow
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {guide.settingsLabel}
              </>
            )}
          </button>
        )}

        {guide.isWindows && (
          <a
            href="ms-settings:privacy-microphone"
            data-testid="open-windows-mic-settings-link"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <Settings className="h-3.5 w-3.5 text-[#142B46]" />
            Open Windows Mic Privacy Settings
            <ExternalLink className="h-3 w-3 text-slate-500" />
          </a>
        )}
      </div>

      {guide.settingsUrl && (
        <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
          <Mic className="h-3 w-3 shrink-0 text-slate-400" />
          Exact settings URL:{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 break-all">
            {guide.settingsUrl}
          </code>
        </p>
      )}
    </div>
  );
};
