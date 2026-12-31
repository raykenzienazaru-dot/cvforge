import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

export interface ExportOptions {
  fileName: string;
  pixelRatio?: number;
}

function triggerDownload(href: string, downloadName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = downloadName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function waitForAssets(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
}

export async function captureA4PagePng(
  element: HTMLElement,
  pixelRatio = 2.5
): Promise<string> {
  await waitForAssets();

  const dataUrl = await toPng(element, {
    width: 794,
    height: 1123,
    pixelRatio,
    backgroundColor: '#ffffff',
    cacheBust: false,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      margin: '0',
      boxShadow: 'none',
    },
    filter: (node) => {
      if (node instanceof HTMLElement && node.dataset.exportIgnore === 'true') {
        return false;
      }
      return true;
    },
  });

  return dataUrl;
}

export async function downloadSinglePagePng(
  element: HTMLElement,
  options: ExportOptions & { pageNumber?: number; totalPages?: number }
): Promise<void> {
  const dataUrl = await captureA4PagePng(element, options.pixelRatio ?? 2.5);
  const suffix =
    options.totalPages && options.totalPages > 1 && options.pageNumber
      ? `-page-${options.pageNumber}`
      : '';
  triggerDownload(dataUrl, `${options.fileName}${suffix}.png`);
}

export async function downloadAllPagesPngZip(
  elements: HTMLElement[],
  options: ExportOptions
): Promise<void> {
  if (elements.length === 0) return;

  if (elements.length === 1) {
    await downloadSinglePagePng(elements[0], options);
    return;
  }

  const zip = new JSZip();
  const ratio = options.pixelRatio ?? 2.5;

  for (let i = 0; i < elements.length; i++) {
    const dataUrl = await captureA4PagePng(elements[i], ratio);
    const base64 = dataUrl.split(',')[1];
    zip.file(`${options.fileName}-halaman-${i + 1}.png`, base64, { base64: true });
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const blobUrl = URL.createObjectURL(blob);
  triggerDownload(blobUrl, `${options.fileName}-all-pages.zip`);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}

export async function downloadAllPagesPngSeparate(
  elements: HTMLElement[],
  options: ExportOptions
): Promise<void> {
  const ratio = options.pixelRatio ?? 2.5;
  for (let i = 0; i < elements.length; i++) {
    const dataUrl = await captureA4PagePng(elements[i], ratio);
    const suffix = elements.length > 1 ? `-halaman-${i + 1}` : '';
    triggerDownload(dataUrl, `${options.fileName}${suffix}.png`);
    await new Promise((r) => setTimeout(r, 250));
  }
}

export async function downloadMultiPagePdf(
  elements: HTMLElement[],
  options: ExportOptions
): Promise<void> {
  if (elements.length === 0) return;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const ratio = options.pixelRatio ?? 2.5;

  for (let i = 0; i < elements.length; i++) {
    const dataUrl = await captureA4PagePng(elements[i], ratio);
    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  }

  pdf.save(`${options.fileName}.pdf`);
}

export function triggerBrowserVectorPrint(): void {
  window.print();
}
