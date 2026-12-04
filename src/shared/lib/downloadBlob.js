export function downloadBlob(blob, filename) {
  const url = globalThis.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
}
