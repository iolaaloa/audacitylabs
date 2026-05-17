'use client';
import { useEffect, useState } from 'react';

export function DisclaimerModal() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem('va_disclaimer_dismissed')) {
      setVisible(true);
    }
  }, []);

  function dismiss() {
    sessionStorage.setItem('va_disclaimer_dismissed', '1');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white rounded max-w-md w-full p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">VoiceAid Ghana</h2>

        <div className="space-y-3 text-sm text-gray-700">
          <p>
            VoiceAid Ghana is a demonstration tool. It does not replace
            professional medical advice. Always seek care from a qualified health worker for
            serious symptoms.
          </p>
          <p className="text-gray-600 italic">
            VoiceAid Ghana yɛ demo nhyehyɛe. Ɛnyɛ n'ananmu ama
            onyansafoɔ adwuma yɛ. Hwehwɛ mmoa fi onyansafoɔ a wapɛ sɛ ɔboa wo wɔ yare a
            ɛhia mmoa ntɛm hɔ.
          </p>
        </div>

        <button
          onClick={dismiss}
          className="mt-6 w-full bg-ghana-green hover:bg-green-800 text-white font-semibold py-3 rounded transition-colors"
        >
          I understand
        </button>
      </div>
    </div>
  );
}
