import { backendUrl } from './backendUrl.js'

export const getPosts = async (queryParams) => {
  const res = await fetch(
    `${backendUrl}/posts?` + new URLSearchParams(queryParams),
  )
  return await res.json()
}

export const getPostById = async (postId) => {
  const res = await fetch(`${backendUrl}/posts/${postId}`)
  return await res.json()
}

export const createPost = async (token, post) => {
  const res = await fetch(`${backendUrl}/posts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(post),
  })
  if (!res.ok) throw new Error(`Failed to create post (HTTP ${res.status})`)
  return await res.json()
}
