/* global use, db */
use('blog-simulated')

db.getCollection('events').aggregate([
  { $match: { action: 'startView' } },
  {
    $group: {
      _id: {
        post: '$post',
        day: { $dateTrunc: { date: '$date', unit: 'day' } },
      },
      views: { $count: {} },
    },
  },
  { $sort: { '_id.day': 1 } },
])
