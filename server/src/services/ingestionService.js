import { readFile } from 'fs/promises';
import { parse } from 'csv-parse/sync';
import { httpError } from '../utils/httpError.js';

const sentenceSummary = (text) => text.replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 3).join(' ');
export const chunkText = (text, size = 1200, overlap = 200) => {
  const chunks = []; let cursor = 0;
  while (cursor < text.length) {
    let end = Math.min(cursor + size, text.length);
    if (end < text.length) end = Math.max(text.lastIndexOf('\n\n', end), text.lastIndexOf('. ', end), end - 250);
    const value = text.slice(cursor, end).trim();
    if (value) chunks.push(value);
    cursor = Math.max(end, cursor + size - overlap);
  }
  return chunks;
};

export function createIngestionService(repository) {
  return {
    async process(document) {
      await repository.updateById('documents', document.id, { status: 'processing', processingError: undefined });
      try {
        const source = await readFile(document.metadata.filePath);
        let extractedText;
        if (['txt', 'md'].includes(document.fileType)) extractedText = source.toString('utf8');
        else if (document.fileType === 'csv') {
          const rows = parse(source, { columns: true, skip_empty_lines: true, relax_column_count: true });
          extractedText = rows.map((row, index) => `Row ${index + 1}: ${Object.entries(row).map(([key, value]) => `${key}: ${value}`).join('; ')}`).join('\n');
        } else throw httpError(422, `Extraction for ${document.fileType.toUpperCase()} files will be enabled in the next ingestion increment`);
        const cleaned = extractedText.replace(/\u0000/g, '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
        if (cleaned.length < 20) throw httpError(422, 'The document contains too little extractable text');
        const chunks = chunkText(cleaned);
        await repository.deleteWhere('document_chunks', { documentId: document.id, userId: document.userId });
        await Promise.all(chunks.map((text, chunkIndex) => repository.create('document_chunks', { userId: document.userId, workspaceId: document.workspaceId, documentId: document.id, chunkIndex, text, tokenCountApprox: Math.ceil(text.length / 4), metadata: { documentName: document.originalName } })));
        return repository.updateById('documents', document.id, { status: 'ready', extractedText: cleaned, summary: sentenceSummary(cleaned), pageCount: 1 });
      } catch (error) {
        await repository.updateById('documents', document.id, { status: 'failed', processingError: error.message });
        throw error;
      }
    }
  };
}
