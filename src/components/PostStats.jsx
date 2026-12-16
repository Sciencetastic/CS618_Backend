import { useQuery } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import {
  VictoryAxis,
  VictoryBar,
  VictoryChart,
  VictoryLine,
  VictoryTooltip,
  VictoryVoronoiContainer,
} from 'victory'
import {
  getTotalViews,
  getDailyViews,
  getDailyDurations,
} from '../api/events.js'

const dayLabel = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function PostStats({ postId }) {
  const totalViews = useQuery({
    queryKey: ['totalViews', postId],
    queryFn: () => getTotalViews(postId),
  })
  const dailyViews = useQuery({
    queryKey: ['dailyViews', postId],
    queryFn: () => getDailyViews(postId),
  })
  const dailyDurations = useQuery({
    queryKey: ['dailyDurations', postId],
    queryFn: () => getDailyDurations(postId),
  })

  if (totalViews.isPending || dailyViews.isPending || dailyDurations.isPending)
    return <p>Loading statistics…</p>
  if (totalViews.isError || dailyViews.isError || dailyDurations.isError)
    return <p role='alert'>Could not load post statistics.</p>

  const dailyPoints = dailyViews.data.map(({ _id, views }) => ({
    x: dayLabel.format(new Date(_id)),
    y: views,
    label: views + (views === 1 ? ' view' : ' views'),
  }))
  const durationPoints = dailyDurations.data.map(
    ({ _id, averageDuration }) => ({
      x: dayLabel.format(new Date(_id)),
      y: averageDuration / 60000,
    }),
  )

  return (
    <section aria-label='Post statistics' style={{ maxWidth: 512 }}>
      <p aria-live='polite'>
        <strong>{totalViews.data.views} total views</strong>
      </p>
      <h3>Daily Views</h3>
      {dailyPoints.length ? (
        <VictoryChart domainPadding={20} height={250}>
          <VictoryAxis tickCount={6} />
          <VictoryAxis
            dependentAxis
            tickFormat={(value) => (Number.isInteger(value) ? value : '')}
          />
          <VictoryBar data={dailyPoints} labelComponent={<VictoryTooltip />} />
        </VictoryChart>
      ) : (
        <p>No views recorded yet.</p>
      )}
      <h3>Daily Average Viewing Duration</h3>
      {durationPoints.length ? (
        <VictoryChart
          domainPadding={20}
          height={250}
          containerComponent={
            <VictoryVoronoiContainer
              voronoiDimension='x'
              labels={({ datum }) => datum.y.toFixed(2) + ' minutes'}
              labelComponent={<VictoryTooltip />}
            />
          }
        >
          <VictoryAxis tickCount={6} />
          <VictoryAxis dependentAxis />
          <VictoryLine data={durationPoints} />
        </VictoryChart>
      ) : (
        <p>No completed viewing sessions yet.</p>
      )}
    </section>
  )
}

PostStats.propTypes = { postId: PropTypes.string.isRequired }
