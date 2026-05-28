// Re-export NextAuth route handlers so the App Router catch-all is a thin file.
import { handlers } from './auth';

export const { GET, POST } = handlers;
