/**
 * Number of blog posts, derived from the markdown files themselves.
 * Uses a lazy glob (no eager imports) so the palette can show the count
 * without pulling the full article contents into the main bundle.
 */
const blogFiles = import.meta.glob('/src/content/blogs/*.md', {
  query: '?raw',
  import: 'default',
});

export const blogCount = Object.keys(blogFiles).length;
