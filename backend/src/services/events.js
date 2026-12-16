import { v4 as uuidv4 } from 'uuid'
import { Event } from '../db/models/event.js'

export async function trackEvent({
  postId,
  action,
  session = uuidv4(),
  date = Date.now(),
}) {
  const key = { post: postId, session, action }
  return Event.findOneAndUpdate(
    key,
    { $setOnInsert: { ...key, date } },
    { upsert: true, new: true, runValidators: true },
  )
}

export async function getTotalViews(postId) {
  return {
    views: await Event.countDocuments({ post: postId, action: 'startView' }),
  }
}

export async function getDailyViews(postId) {
  return Event.aggregate([
    { $match: { post: postId, action: 'startView' } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$date', unit: 'day' } },
        views: { $count: {} },
      },
    },
    { $sort: { _id: 1 } },
  ])
}

export async function getDailyDurations(postId) {
  return Event.aggregate([
    { $match: { post: postId } },
    {
      $group: {
        _id: '$session',
        startDate: {
          $min: { $cond: [{ $eq: ['$action', 'startView'] }, '$date', null] },
        },
        endDate: {
          $max: { $cond: [{ $eq: ['$action', 'endView'] }, '$date', null] },
        },
      },
    },
    { $match: { startDate: { $type: 'date' }, endDate: { $type: 'date' } } },
    { $match: { $expr: { $gte: ['$endDate', '$startDate'] } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$startDate', unit: 'day' } },
        averageDuration: { $avg: { $subtract: ['$endDate', '$startDate'] } },
      },
    },
    { $sort: { _id: 1 } },
  ])
}
