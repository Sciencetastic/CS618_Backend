/* eslint-env node */
import dotenv from 'dotenv'
import { initDatabase } from './src/db/init.js'
import { Post } from './src/db/models/post.js'
import { User } from './src/db/models/user.js'
import { Event } from './src/db/models/event.js'
import { createUser } from './src/services/users.js'
import { createPost } from './src/services/posts.js'
import { trackEvent } from './src/services/events.js'

dotenv.config()
const simulationDatabase = 'mongodb://localhost:27017/blog-simulated'
process.env.DATABASE_URL = simulationDatabase

const simulationEnd = Date.now()
const simulationStart = simulationEnd - 1000 * 60 * 60 * 24 * 30
const simulatedUsers = 5
const simulatedPosts = 10
const simulatedViews = 10000

async function simulateEvents() {
  const connection = await initDatabase()
  try {
    const counts = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Event.countDocuments(),
    ])
    if (counts.some(Boolean)) {
      console.log(
        'blog-simulated already contains data. Existing records were preserved.',
      )
      return
    }

    const createdUsers = await Promise.all(
      Array.from({ length: simulatedUsers }, (_, u) =>
        createUser({ username: 'user-' + u, password: 'password-' + u }),
      ),
    )
    console.log('created ' + createdUsers.length + ' users')

    const createdPosts = await Promise.all(
      Array.from({ length: simulatedPosts }, (_, p) => {
        const randomUser =
          createdUsers[Math.floor(Math.random() * simulatedUsers)]
        return createPost(randomUser._id, {
          title: 'Test Post ' + p,
          contents: 'This is a test post ' + p,
        })
      }),
    )
    console.log('created ' + createdPosts.length + ' posts')

    for (let offset = 0; offset < simulatedViews; offset += 100) {
      const batchSize = Math.min(100, simulatedViews - offset)
      await Promise.all(
        Array.from({ length: batchSize }, async () => {
          const randomPost =
            createdPosts[Math.floor(Math.random() * simulatedPosts)]
          const sessionStart =
            simulationStart + Math.random() * (simulationEnd - simulationStart)
          const sessionEnd =
            sessionStart + 1000 * Math.floor(Math.random() * 60 * 5)
          const event = await trackEvent({
            postId: randomPost._id,
            action: 'startView',
            date: new Date(sessionStart),
          })
          await trackEvent({
            postId: randomPost._id,
            session: event.session,
            action: 'endView',
            date: new Date(sessionEnd),
          })
        }),
      )
    }
    console.log('successfully simulated ' + simulatedViews + ' views')
  } finally {
    await connection.disconnect()
  }
}

await simulateEvents()
