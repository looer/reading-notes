import { getAllBooks } from '~/utils/parser';

const MAX_RESULTS = 50;
const CONTEXT = 70;

// Lowercase and drop accents, so "perche" finds "perché". Keeps string length unchanged.
const normalize = (text: string) =>
    text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export interface NoteMatch {
    slug: string;
    title: string;
    author: string;
    identifier: string;
    before: string;
    match: string;
    after: string;
}

export default defineEventHandler(async (event): Promise<NoteMatch[]> => {
    const q = String(getQuery(event).q ?? '').trim();
    if (q.length < 3) return [];

    const needle = normalize(q);
    const books = await getAllBooks();
    const results: NoteMatch[] = [];

    for (const book of books) {
        for (const annotation of book.annotations) {
            // NFC first so normalize() only strips combining marks and indexes line up
            const text = annotation.text.normalize('NFC');
            const index = normalize(text).indexOf(needle);
            if (index === -1) continue;

            const start = Math.max(0, index - CONTEXT);
            const end = Math.min(text.length, index + needle.length + CONTEXT);
            results.push({
                slug: book.slug,
                title: book.title,
                author: book.author,
                identifier: annotation.identifier,
                before: (start > 0 ? '…' : '') + text.slice(start, index),
                match: text.slice(index, index + needle.length),
                after: text.slice(index + needle.length, end) + (end < text.length ? '…' : ''),
            });
            if (results.length >= MAX_RESULTS) return results;
        }
    }
    return results;
});
