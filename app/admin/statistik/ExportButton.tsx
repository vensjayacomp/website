'use client';

/**
 * ExportButton — client island.
 * Triggers browser print dialog which can be saved as PDF.
 * Isolated as a client component so the parent page stays a Server Component.
 */
export default function ExportButton() {
  const handleExport = () => {
    // Stub: opens the browser's native print/save-as-PDF dialog.
    // Replace with a dedicated PDF library (e.g. @react-pdf/renderer) if needed.
    window.print();
  };

  return (
    <button
      id="export-pdf-btn"
      onClick={handleExport}
      className="cursor-pointer px-4 py-2 bg-primary text-on-primary rounded-xl text-sm font-semibold shadow-glow hover:-translate-y-0.5 transition-transform"
    >
      Ekspor PDF
    </button>
  );
}
