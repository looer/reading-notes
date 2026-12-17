import { getBookSummaries } from '~/utils/parser';

export default defineEventHandler(async () => {
    try {
        return await getBookSummaries();
    } catch (error) {
        throw createError({
            statusCode: 500,
            message: 'Failed to load books',
        });
    }
});
