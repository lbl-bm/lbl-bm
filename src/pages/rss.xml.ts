import rss from '@astrojs/rss';
import { publishedPosts } from '../lib/posts';
import { url } from '../lib/url';

export async function GET({ site }) {
  return rss({ title: 'Byron · Blog', description: '项目手记与博客归档', site,
    customData: '<language>zh-CN</language>', items: (await publishedPosts()).map(post => ({
      title: post.data.title, description: post.data.description, pubDate: post.data.published,
      link: url('posts/' + post.id + '/'),
    })),
  });
}
