import { getAllBooks } from '~/utils/parser';
import { isPassage } from '~/utils/passage';

export default defineEventHandler(async () => {
    const books = await getAllBooks();
    const candidates = books.flatMap(book =>
        book.annotations
            .filter(a => isPassage(a.text))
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
