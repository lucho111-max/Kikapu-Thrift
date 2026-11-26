import { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[40px] px-3.5 rounded-xl border border-[#14532D] bg-[#F2F8F4] text-[#14532D] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#E8F3EC] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuideModal(true)}
        className="min-h-[40px] px-3.5 rounded-xl border border-[#D4D3CE] bg-white text-[#141413] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F7F7F5] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="w-3.5 h-3.5 text-[#14532D]" />
        <span>{isIOS ? 'Add to Home' : 'Get App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="install-guide-title"
                className="font-display text-lg font-bold text-[#141413]"
              >
                Install Kikapu Mobile App
              </h2>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#575651] hover:bg-[#F7F7F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-3 space-y-3 text-sm text-[#3F3E3A]">
                <p>Install Kikapu directly onto your iPhone or iPad home screen:</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>
                    Tap the <span className="inline-flex items-center gap-1 font-semibold"><Share className="w-3.5 h-3.5 inline" /> Share</span> button in Safari.
                  </li>
                  <li>
                    Scroll down and tap <span className="font-semibold">Add to Home Screen</span>.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-sm text-[#3F3E3A]">
                <p>Add Kikapu to your phone or desktop home screen for instant full-screen access:</p>
                <ol className="space-y-2 list-decimal list-inside">
                  <li>Open your browser menu (three dots in Chrome or Edge).</li>
                  <li>
                    Tap <span className="font-semibold">Add to Home screen</span> or{' '}
                    <span className="font-semibold">Install app</span>.
                  </li>
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
