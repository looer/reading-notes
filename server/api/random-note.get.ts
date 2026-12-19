import { getAllBooks } from '~/utils/parser';

// Passages short enough to read at a glance on the home page
const MIN_LENGTH = 40;
const MAX_LENGTH = 420;

export default defineEventHandler(async () => {
    const books = await getAllBooks();
    const candidates = books.flatMap(book =>
        book.annotations
            .filter(a => a.text.trim().length >= MIN_LENGTH && a.text.trim().length <= MAX_LENGTH)
            .map(annotation => ({ book, annotation }))
    );
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (!pick) {
        throw createError({ statusCode: 404, message: 'No notes yet' });
    }
    const { book, annotation } = pick;
    return {
        book: { slug: book.slug, title: book.title, author: book.author },
        annotation: { ...annotation, text: annotation.text.trim() },
    };
});
