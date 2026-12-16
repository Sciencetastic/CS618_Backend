import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { Header } from '../components/Header.jsx'
import { Post } from '../components/Post.jsx'
import { PostStats } from '../components/PostStats.jsx'
import { getPostById } from '../api/posts.js'
import { useEffect } from 'react'
import { postTrackEvent } from '../api/events.js'
import { getUserInfo } from '../api/users.js'
import { Helmet } from 'react-helmet-async'
export function ViewPost({ postId }) {
  const postQuery = useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPostById(postId),
  })

  const post = postQuery.data
  const visiblePostId = post?._id
  const queryClient = useQueryClient()
  const { mutateAsync: trackEvent } = useMutation({
    mutationFn: postTrackEvent,
  })

  useEffect(() => {
    if (!visiblePostId) return

    let started
    let ended = false
    const session = window.crypto.randomUUID()
    const track = (action) =>
      trackEvent({ postId: visiblePostId, session, action })
    const timer = window.setTimeout(() => {
      started = track('startView')
      void started
        .then(async () => {
          await queryClient.invalidateQueries({
            queryKey: ['totalViews', visiblePostId],
          })
          await queryClient.invalidateQueries({
            queryKey: ['dailyViews', visiblePostId],
          })
        })
        .catch((error) => console.error('Could not record post view', error))
    }, 1000)
    const end = () => {
      window.clearTimeout(timer)
      if (!started || ended) return
      ended = true
      void started
        .then(() => track('endView'))
        .then(() =>
          queryClient.invalidateQueries({
            queryKey: ['dailyDurations', visiblePostId],
          }),
        )
        .catch((error) => console.error('Could not finish post view', error))
    }
    window.addEventListener('pagehide', end)
    return () => {
      window.removeEventListener('pagehide', end)
      end()
    }
  }, [visiblePostId, queryClient, trackEvent])
  const userInfoQuery = useQuery({
    queryKey: ['users', post?.author],
    queryFn: () => getUserInfo(post?.author),
    enabled: Boolean(post?.author),
  })
  const userInfo = userInfoQuery.data ?? {}
  function truncate(str, max = 160) {
    if (!str) return str
    if (str.length > max) {
      return str.slice(0, max - 3) + '...'
    } else {
      return str
    }
  }
  return (
    <div style={{ padding: 8 }}>
      {post && (
        <Helmet>
          <title>{post.title} | Full-Stack React Blog</title>
          <meta name='description' content={truncate(post.contents)} />
          <meta property='og:type' content='article' />
          <meta property='og:title' content={post.title} />
          <meta property='og:article:published_time' content={post.createdAt} />
          <meta property='og:article:modified_time' content={post.updatedAt} />
          <meta property='og:article:author' content={userInfo.username} />
          {(post.tags ?? []).map((tag) => (
            <meta key={tag} property='og:article:tag' content={tag} />
          ))}
        </Helmet>
      )}
      <Header />
      <br />
      <hr />
      <Link to='/'>Back to main page</Link>
      <br />
      <hr />
      {post ? (
        <div>
          <Post {...post} fullPost id={postId} author={userInfo} />
          <hr /> <PostStats postId={postId} />
        </div>
      ) : (
        `Post with id${postId} not found.`
      )}
    </div>
  )
}
ViewPost.propTypes = {
  postId: PropTypes.string.isRequired,
}
