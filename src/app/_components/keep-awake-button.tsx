"use client";

import { useEffect, useState } from "react";

export function KeepAwakeButton() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => setSupported("wakeLock" in navigator), []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let lock: WakeLockSentinel | null = null;

    // Browsers release the lock when the page is hidden, so request it again on return.
    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (cancelled) {
          next.release();
          return;
        }
        lock?.release();
        lock = next;
      } catch {
        if (!cancelled && document.visibilityState === "visible") {
          setEnabled(false);
          setError(true);
        }
      }
    };

    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release();
    };
  }, [enabled]);

  if (!supported) return null;

  return (
    <div className="mt-6 text-center">
      <button
        type="button"
        aria-pressed={enabled}
        onClick={() => {
          setError(false);
          setEnabled(!enabled);
        }}
        className={`px-4 py-2 rounded-md border border-green-600 transition duration-200 ${
          enabled ? "bg-green-600 text-white" : "text-green-600"
        }`}
      >
        {enabled ? "Screen will stay on" : "Keep screen on"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          Couldn&apos;t keep the screen on. Your device may be in low power mode.
        </p>
      )}
    </div>
  );
}
