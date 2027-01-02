"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="button-quiet hidden md:inline-flex">
      Print
    </button>
  );
}
