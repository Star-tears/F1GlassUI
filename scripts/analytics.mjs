import { execFileSync } from 'node:child_process'

const args = process.argv.slice(2)
const days = Number(args.find((arg) => !arg.startsWith('--')) ?? 7)
if (!Number.isInteger(days) || days < 1 || days > 90) throw new Error('Choose 1–90 days')
// Early events stored the channel in index1 before grouping by all labels.
const dimensions = [
  "if(blob6 = '', index1, blob6) AS channel",
  'blob3 AS medium',
  'blob4 AS campaign',
  'blob1 AS action',
]
if (args.includes('--pages')) dimensions.push('blob2 AS page')
if (args.includes('--countries')) dimensions.push('blob5 AS country')
const query = `SELECT ${dimensions.join(', ')}, SUM(_sample_interval) AS total
FROM f1glass_site_events
WHERE timestamp >= NOW() - INTERVAL '${days}' DAY AND blob4 != 'smoke'
GROUP BY ${dimensions.map((d) => d.split(' AS ')[1]).join(', ')}
ORDER BY total DESC
LIMIT 1000 FORMAT JSON`
if (args.includes('--sql')) {
  console.log(query)
} else {
  const result = execFileSync('cf', ['analytics-engine', 'sql', 'query', '--body', query], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const { data } = JSON.parse(result)
  if (data.length) console.table(data)
  else console.log('No non-test events in the selected period.')
}
