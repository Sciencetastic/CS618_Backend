import slug from 'slug'
import dotenv from 'dotenv'
dotenv.config()
/* eslint-env node */
const baseUrl = process.env.FRONTEND_URL
export async function generateSitemap() {
  const backendUrl =
    process.env.NODE_ENV === 'production'
      ? process.env.VITE_BACKEND_URL
      : 'http://127.0.0.1:3000/api/v1'
  const postsRequest = await fetch(backendUrl + '/posts')
  if (!postsRequest.ok) throw new Error('Could not load posts for sitemap')
  const posts = await postsRequest.json()
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url>
<loc>${baseUrl}</loc>
</url>
<url>
<loc>${baseUrl}/signup</loc>
</url>
<url>
<loc>${baseUrl}/login</loc>
</url>
${posts
  .map(
    (post) => `
<url>
<loc>${baseUrl}/posts/${post._id}/${slug(post.title)}</loc>
<lastmod>${post.updatedAt ?? post.createdAt}</lastmod>
</url>`,
  )
  .join('')}
</urlset>`
}
