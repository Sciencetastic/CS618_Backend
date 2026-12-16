/* global use, db */
use('blog-simulated')

db.getCollection('events').aggregate([
  {
    $group: {
      _id: { post: '$post', session: '$session' },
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
  { $project: { duration: { $subtract: ['$endDate', '$startDate'] } } },
])
