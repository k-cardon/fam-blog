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
    <>
      <button
        type="button"
        aria-pressed={enabled}
        onClick={() => {
          setError(false);
          setEnabled(!enabled);
        }}
        className={`button-quiet px-3 ${enabled ? "!bg-lemon !text-ink" : ""}`}
      >
        {enabled ? "Screen stays on" : "Keep screen on"}
      </button>
      {error && (
        <p role="alert" className="order-last w-full text-center text-tomato md:text-left">
          Couldn&apos;t keep the screen on. Your device may be in low power mode.
        </p>
      )}
    </>
  );
}
