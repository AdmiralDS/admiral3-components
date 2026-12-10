/** Синхронизирует нативное поле только для drop, фильтрации и изменений списка. */
export function setInputFiles(input: HTMLInputElement, files: readonly File[]) {
  const currentFiles = Array.from(input.files ?? []);
  if (currentFiles.length === files.length && currentFiles.every((file, index) => file === files[index])) return;

  if (files.length === 0) {
    input.value = '';
    return;
  }

  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

export function normalizeMimeType(type: string) {
  return type.split(';', 1)[0].trim().toLowerCase();
}

export function parseAccept(accept = '') {
  return accept
    .toLowerCase()
    .split(',')
    .map((type) => type.trim())
    .filter(Boolean);
}

export function acceptsFile(file: File, types: readonly string[]) {
  if (!types.length) return true;

  const name = file.name.toLowerCase();
  const mimeType = normalizeMimeType(file.type);

  return types.some((type) => {
    if (type.startsWith('.')) return name.endsWith(type);
    if (type.endsWith('/*')) return mimeType.startsWith(type.slice(0, -1));
    return mimeType === type;
  });
}
