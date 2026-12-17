import { getBook } from '~/utils/parser';

export default defineEventHandler(async (event) => {
    const slug = getRouterParam(event, 'slug') ?? '';
    const book = await getBook(slug);
    if (!book) {
        throw createError({ statusCode: 404, message: 'Book not found' });
    }
    return book;
});
