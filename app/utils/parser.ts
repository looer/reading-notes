import { parseStringPromise } from 'xml2js';
import { promises as fs } from 'fs';
import path from 'path';

const ANNOTATIONS_DIR = process.env.ANNOTATIONS_DIR || 'annotations'

function createSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single
        .trim()
}
export interface Annotation {
    identifier: string;
    date: string;
    text: string;
}

export interface Book {
    title: string;
    author: string;
    language: string;
    annotations: Annotation[];
    fileName: string;
    slug: string;
}

export async function parseAnnotationFile(filePath: string): Promise<Book> {
    const content = await fs.readFile(filePath, 'utf-8');
    const result = await parseStringPromise(content);
    const annotationSet = result.annotationSet;

    const publication = annotationSet.publication[0];
    const title = publication['dc:title'][0];
    const author = publication['dc:creator']?.[0] || 'Unknown Author';
    const language = publication['dc:language']?.[0] || 'en';

    const book: Book = {
        title,
        author,
        language,
        annotations: [],
        fileName: path.basename(filePath, '.epub.annot'),
        slug: createSlug(title)
    };

    if (annotationSet.annotation) {
        book.annotations = annotationSet.annotation
            .filter((annotation: any) =>
                annotation['dc:identifier']?.[0] &&
                annotation['dc:date']?.[0] &&
                annotation.target?.[0]?.fragment?.[0]?.text?.[0]
            )
            .map((annotation: any) => ({
                identifier: annotation['dc:identifier'][0],
                date: new Date(annotation['dc:date'][0]).toISOString(),
                text: annotation.target[0].fragment[0].text[0]
            }))
            .sort((a: Annotation, b: Annotation) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    return book;
}

export interface BookSummary {
    title: string;
    author: string;
    slug: string;
    fileName: string;
    annotationCount: number;
    lastAnnotationDate: string | null;
}

// Parsed files, reused until the file changes on disk
const cache = new Map<string, { mtimeMs: number; book: Book }>();

export async function getAllBooks(): Promise<Book[]> {
    const annotationsDir = path.resolve(process.cwd(), 'data', ANNOTATIONS_DIR);
    const files = await fs.readdir(annotationsDir);
    const annotationFiles = files.filter(file => file.endsWith('.epub.annot')).sort();

    const books = await Promise.all(
        annotationFiles.map(async (file) => {
            const filePath = path.join(annotationsDir, file);
            try {
                const { mtimeMs } = await fs.stat(filePath);
                const cached = cache.get(filePath);
                if (cached && cached.mtimeMs === mtimeMs) return { ...cached.book };
                const book = await parseAnnotationFile(filePath);
                cache.set(filePath, { mtimeMs, book });
                return { ...book };
            } catch (error) {
                console.error(`Failed to parse annotation file ${file}:`, error);
                return null;
            }
        })
    );

    // Two files can share a title: keep every slug unique
    const seen = new Map<string, number>();
    return (books.filter(book => book !== null) as Book[]).map(book => {
        const count = (seen.get(book.slug) ?? 0) + 1;
        seen.set(book.slug, count);
        return count > 1 ? { ...book, slug: `${book.slug}-${count}` } : book;
    });
}

export async function getBookSummaries(): Promise<BookSummary[]> {
    const books = await getAllBooks();
    return books.map(({ title, author, slug, fileName, annotations }) => ({
        title,
        author,
        slug,
        fileName,
        annotationCount: annotations.length,
        lastAnnotationDate: annotations.at(-1)?.date ?? null,
    }));
}

export async function getBook(slug: string): Promise<Book | undefined> {
    const books = await getAllBooks();
    return books.find(book => book.slug === slug);
}
