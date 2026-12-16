import { backendUrl } from './backendUrl.js'

const eventsUrl = backendUrl + '/events'

async function requestEvents(path = '', options) {
  const response = await fetch(eventsUrl + path, options)
  if (
    !response.ok ||
    !response.headers.get('content-type')?.includes('application/json')
  ) {
    throw new Error('Event API request failed (HTTP ' + response.status + ')')
  }
  return response.json()
}

export const postTrackEvent = (event) =>
  requestEvents('', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
    keepalive: true,
  })

export const getTotalViews = (postId) => requestEvents('/totalViews/' + postId)
export const getDailyViews = (postId) => requestEvents('/dailyViews/' + postId)
export const getDailyDurations = (postId) =>
  requestEvents('/dailyDurations/' + postId)
