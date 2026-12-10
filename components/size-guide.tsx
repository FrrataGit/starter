import type { Product } from '@/lib/frrata'
import { Icon } from './icons'
import { Sheet } from './ui/sheet'

/** "Size guide" beside Size, and the sheet it opens (mockup § Product): the model line, the chart in cm with the model's
 *  row marked, then how to measure. Only what the API gives. */
export function SizeGuideButton({ chart }: { chart: Product['sizeChart'] }) {
  if (!chart || !chart.rows.length) return null
  return <button type="button" className="lk" popoverTarget="sg"><Icon name="ruler" size={20} />Size guide</button>
}

export function SizeGuide({ chart, model }: { chart: Product['sizeChart']; model: Product['model'] }) {
  if (!chart || !chart.rows.length) return null
  return (
    <Sheet id="sg" title="Size guide" close="Close size guide" place="bot">
      <div style={{ padding: 'var(--s3) var(--s4)', display: 'grid', gap: 'var(--s2)' }}>
        {model ? <p className="c2">The model is {model.height} and wears {model.size}.</p> : null}
        <p className="c2">Measurements in cm.</p>
      </div>
      <table className="chart">
        <thead><tr><th scope="col">Size</th>{chart.columns.map((c) => <th scope="col" key={c}>{c}</th>)}</tr></thead>
        <tbody>
          {chart.rows.map((r) => {
            const me = !!model && model.size === r.size
            return <tr key={r.size} className={me ? 'me' : undefined}><td>{r.size}{me ? <span className="mtag">Model</span> : null}</td>{r.values.map((v, i) => <td key={i}>{v ?? '–'}</td>)}</tr>
          })}
        </tbody>
      </table>
      {chart.howToMeasure ? <div style={{ padding: 'var(--s4)', display: 'grid', gap: 'var(--s2)' }}><h3>How to measure</h3><p className="c2">{chart.howToMeasure}</p></div> : null}
    </Sheet>
  )
}
