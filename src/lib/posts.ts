import { getCollection } from 'astro:content';

export async function publishedPosts() {
  const posts = await getCollection('posts', entry => !entry.data.draft);
  return posts.sort((a,b) =>
    b.data.published.valueOf() - a.data.published.valueOf() || a.id.localeCompare(b.id));
}
export const dateString = (date: Date) => date.toISOString().slice(0,10);
