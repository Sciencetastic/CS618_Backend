import { isObjectIdOrHexString } from 'mongoose'
import {
  getTotalViews,
  getDailyViews,
  getDailyDurations,
  trackEvent,
} from '../services/events.js'
import { getPostById } from '../services/posts.js'

export function eventRoutes(app) {
  app.post('/api/v1/events', async (req, res, next) => {
    try {
      const { postId, session, action } = req.body ?? {}
      if (
        !isObjectIdOrHexString(postId) ||
        !['startView', 'endView'].includes(action) ||
        (session !== undefined &&
          (typeof session !== 'string' ||
            session.length === 0 ||
            session.length > 128)) ||
        (action === 'endView' && !session)
      )
        return res.status(400).json({ error: 'Invalid view event' })

      const post = await getPostById(postId)
      if (!post) return res.status(404).json({ error: 'Post not found' })
      const event = await trackEvent({ postId: post._id, session, action })
      return res.json({ session: event.session })
    } catch (error) {
      return next(error)
    }
  })

  app.get('/api/v1/events/totalViews/:postId', async (req, res, next) => {
    try {
      const { postId } = req.params
      if (!isObjectIdOrHexString(postId))
        return res.status(400).json({ error: 'Invalid post ID' })
      const post = await getPostById(postId)
      if (!post) return res.status(404).json({ error: 'Post not found' })
      const stats = await getTotalViews(post._id)
      return res.set('Cache-Control', 'no-store').json(stats)
    } catch (error) {
      return next(error)
    }
  })

  app.get('/api/v1/events/dailyViews/:postId', async (req, res, next) => {
    try {
      const { postId } = req.params
      if (!isObjectIdOrHexString(postId))
        return res.status(400).json({ error: 'Invalid post ID' })
      const post = await getPostById(postId)
      if (!post) return res.status(404).json({ error: 'Post not found' })
      const stats = await getDailyViews(post._id)
      return res.set('Cache-Control', 'no-store').json(stats)
    } catch (error) {
      return next(error)
    }
  })

  app.get('/api/v1/events/dailyDurations/:postId', async (req, res, next) => {
    try {
      const { postId } = req.params
      if (!isObjectIdOrHexString(postId))
        return res.status(400).json({ error: 'Invalid post ID' })
      const post = await getPostById(postId)
      if (!post) return res.status(404).json({ error: 'Post not found' })
      const stats = await getDailyDurations(post._id)
      return res.set('Cache-Control', 'no-store').json(stats)
    } catch (error) {
      return next(error)
    }
  })
}
