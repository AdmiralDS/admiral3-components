import {
  DocumentsDocOkOutline,
  DocumentsFileCSVOutline,
  DocumentsFileTXTOutline,
  DocumentsFileWordOutline,
  DocumentsJpgOutline,
  DocumentsPDFOutline,
  DocumentsPPTOutline,
  DocumentsXLSOutline,
  DocumentsZIPOutline,
} from '@admiral-ds/admiral3-icons';

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
// При округлении до десятых 999,95 уже отображается как 1 000.
const NEXT_UNIT_THRESHOLD = 999.95;

export function formatSize(bytes: number) {
  let value = bytes;
  let unitIndex = 0;
  while (value >= NEXT_UNIT_THRESHOLD && unitIndex < SIZE_UNITS.length - 1) {
    value /= 1000;
    unitIndex += 1;
  }

  return `${value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ${SIZE_UNITS[unitIndex]}`;
}

const IMAGE_MIME_MAP = {
  'image/jpeg': 'JPG',
  'image/jxl': 'JXL',
  'image/png': 'PNG',
  'image/apng': 'APNG',
  'image/gif': 'GIF',
  'image/webp': 'WEBP',
  'image/svg+xml': 'SVG',
  'image/tiff': 'TIFF',
  'image/heic': 'HEIC',
  'image/heif': 'HEIF',
  'image/avif': 'AVIF',
  'image/bmp': 'BMP',
  'image/x-icon': 'ICO',
  'image/vnd.microsoft.icon': 'ICO',
};

const IMAGE_EXTENSIONS = new Set([
  ...Object.values(IMAGE_MIME_MAP),
  'JPEG',
  'JPE',
  'JIF',
  'JFIF',
  'PJPEG',
  'PJP',
  'TIF',
  'DIB',
  'SVGZ',
  'HIF',
]);

const VISIO_EXTENSIONS = new Set([
  'VSD',
  'VSDX',
  'VSDM',
  'VSS',
  'VSSX',
  'VSSM',
  'VST',
  'VSTX',
  'VSTM',
  'VDX',
  'VSX',
  'VTX',
  'VSW',
]);

/**
 * Словарь соответствий MIME-типов человекочитаемым расширениям.
 * Периодически сверяйте MIME_MAP и IMAGE_MIME_MAP с реестром IANA и значениями File.type
 * в поддерживаемых браузерах. При необходимости обновляйте словари.
 *
 * https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/MIME_types#important_mime_types_for_web_developers
 * https://www.iana.org/assignments/media-types/media-types.xhtml
 */
const MIME_MAP: Record<string, string> = {
  ...IMAGE_MIME_MAP,

  // ==================== PDF ====================
  'application/pdf': 'PDF',

  // ==================== ТЕКСТ И ДАННЫЕ ====================
  'text/plain': 'TXT',
  'text/csv': 'CSV',
  'text/calendar': 'ICS',
  'text/html': 'HTML',
  'text/rtf': 'RTF',
  'text/markdown': 'MD',
  'application/json': 'JSON',
  'application/yaml': 'YAML',
  'application/x-yaml': 'YAML',
  'application/xml': 'XML',
  'text/xml': 'XML',
  'application/rtf': 'RTF',

  // ==================== WORD (DOC) ====================
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'application/vnd.ms-word.document.macroenabled.12': 'DOCM',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.template': 'DOTX',
  'application/vnd.ms-word.template.macroenabled.12': 'DOTM',

  // ==================== EXCEL (XLS) ====================
  'application/vnd.ms-excel': 'XLS',
  'application/x-ms-excel': 'XLS',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
  'application/vnd.ms-excel.sheet.macroenabled.12': 'XLSM',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.template': 'XLTX',
  'application/vnd.ms-excel.template.macroenabled.12': 'XLTM',

  // ==================== POWERPOINT (PPT) ====================
  'application/vnd.ms-powerpoint': 'PPT',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PPTX',
  'application/vnd.ms-powerpoint.presentation.macroenabled.12': 'PPTM',
  'application/vnd.openxmlformats-officedocument.presentationml.template': 'POTX',
  'application/vnd.ms-powerpoint.template.macroenabled.12': 'POTM',

  // ==================== VISIO ====================
  'application/visio': 'VSD',
  'application/x-visio': 'VSD',
  'application/vnd.visio': 'VSD',
  'application/vnd.visio2013': 'VISIO',
  'application/vnd.ms-visio': 'VSD',
  'application/visio.drawing': 'VSD',
  'application/vsd': 'VSD',
  'application/x-vsd': 'VSD',
  'image/x-vsd': 'VSD',
  'zz-application/zz-winassoc-vsd': 'VSD',

  // ==================== PROJECT / PUBLISHER ====================
  'application/vnd.ms-project': 'MPP',
  'application/x-mspublisher': 'PUB',
  'application/vnd.ms-publisher': 'PUB',

  // ==================== АРХИВЫ ====================
  'application/zip': 'ZIP',
  'application/x-rar-compressed': 'RAR',
  'application/x-rar': 'RAR',
  'application/vnd.rar': 'RAR',
  'application/x-7z-compressed': '7Z',
  'application/x-7z': '7Z',
  'application/x-tar': 'TAR',
  'application/gzip': 'GZ',
  'application/x-gzip': 'GZ',

  // ==================== АУДИО ====================
  'audio/mpeg': 'MP3',
  'audio/wav': 'WAV',
  'audio/x-wav': 'WAV',
  'audio/matroska': 'MKA',
  'audio/ogg': 'OGG',
  'audio/aac': 'AAC',
  'audio/flac': 'FLAC',
  'audio/webm': 'WEBM-A',

  // ==================== ВИДЕО ====================
  'video/mp4': 'MP4',
  'video/webm': 'WEBM',
  'video/quicktime': 'MOV',
  'video/avi': 'AVI',
  'video/x-msvideo': 'AVI',
  'video/matroska': 'MKV',
  'video/x-matroska': 'MKV',
};

/** Принимает MIME-тип в нижнем регистре без параметров и расширение в верхнем регистре без точки. */
export function formatFileType(mimeType: string, extension: string): string {
  if (Object.hasOwn(MIME_MAP, mimeType)) {
    const format = MIME_MAP[mimeType];
    // Браузеры могут возвращать один MIME-тип для разных форматов Visio.
    if ((format === 'VSD' || format === 'VISIO') && VISIO_EXTENSIONS.has(extension)) return extension;
    return format;
  }

  if (mimeType.startsWith('image/')) return 'IMAGE';
  if (mimeType.startsWith('video/')) return 'VIDEO';
  if (mimeType.startsWith('audio/')) return 'AUDIO';
  if (mimeType.startsWith('text/')) return 'TXT';

  if (mimeType.includes('zip') || mimeType.includes('compressed') || mimeType.includes('archive')) {
    return 'ARCHIVE';
  }

  return 'FILE';
}

const FILE_ICONS: Record<string, typeof DocumentsDocOkOutline> = {
  CSV: DocumentsFileCSVOutline,
  DOC: DocumentsFileWordOutline,
  DOCX: DocumentsFileWordOutline,
  PDF: DocumentsPDFOutline,
  PPT: DocumentsPPTOutline,
  PPTX: DocumentsPPTOutline,
  TXT: DocumentsFileTXTOutline,
  XLS: DocumentsXLSOutline,
  XLSX: DocumentsXLSOutline,
  ZIP: DocumentsZIPOutline,
};

export function getFileTypeIcon(mimeType: string, format: string, extension: string) {
  if (Object.hasOwn(IMAGE_MIME_MAP, mimeType) || (!mimeType && IMAGE_EXTENSIONS.has(extension))) {
    return DocumentsJpgOutline;
  }

  return FILE_ICONS[format] ?? FILE_ICONS[extension] ?? DocumentsDocOkOutline;
}
