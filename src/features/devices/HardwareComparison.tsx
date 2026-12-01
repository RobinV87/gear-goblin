import { useState } from 'react'
import { getHandheldModels, getHandheldSpecs, handheldManufacturers } from './handheldCatalog'
import type { Device } from './model'

const fields = [['Display','display'],['Processor','cpu'],['Graphics','gpu'],['RAM','ram'],['Storage','storage'],['Operating system','system'],['Battery','battery'],['Wireless','wireless']] as const
type Candidate = { manufacturer: string; model: string }
export function HardwareComparison({ devices }: { devices: Device[] }) {
  const [ids, setIds] = useState(['','',''])
  const [candidate, setCandidate] = useState<Candidate>({ manufacturer: '', model: '' })
  const options = devices.map(d => ({ id: d.id, label: d.nickname ? d.nickname + ' (' + d.model + ')' : d.manufacturer + ' ' + d.model, manufacturer: d.manufacturer, model: d.model }))
  if (candidate.manufacturer.trim() && candidate.model.trim()) options.push({ ...candidate, id: 'candidate', label: candidate.manufacturer + ' ' + candidate.model + ' (wishlist)' })
  const selected = ids.flatMap(id => options.filter(o => o.id === id)).map(o => ({ ...o, specs: getHandheldSpecs(o.manufacturer,o.model) }))
  const rows = fields.map(([label,key]) => ({ label, values: selected.map(d => d.specs?.[key]?.trim() || null) }))
  const comparable = rows.filter(row => row.values.length === 2 && row.values.every(Boolean))
  const matching = comparable.filter(row => row.values[0]?.toLowerCase() === row.values[1]?.toLowerCase()).length
  return <section className="hardware-comparison">
    <p>Compare your hoard with your next potential purchase. Catalogue specifications are not measured emulation benchmarks.</p>
    <details className="model-specifications"><summary>Add a wishlist or custom model</summary>
      <div className="fields"><label>Manufacturer<input list="compare-brands" value={candidate.manufacturer} onChange={e => setCandidate({ manufacturer: e.target.value, model: '' })}/></label>
      <datalist id="compare-brands">{handheldManufacturers.map(brand => <option key={brand} value={brand}/>)}</datalist>
      <label>Model<input list="compare-models" value={candidate.model} onChange={e => setCandidate(c => ({ ...c, model: e.target.value }))}/></label>
      <datalist id="compare-models">{getHandheldModels(candidate.manufacturer)?.map(model => <option key={model} value={model}/>)}</datalist></div>
      <p>Temporary comparison only. Your collection is unchanged.</p>
    </details>
    <div className="fields">{ids.map((id,i) => <label key={i}>Handheld {i+1}{i===2 ? ' (optional)' : ''}<select value={options.some(o => o.id===id) ? id : ''} onChange={e => setIds(current => current.map((v,j) => i===j ? e.target.value : v))}><option value="">Select handheld</option>{options.filter(o => o.id===id || !ids.includes(o.id)).map(o => <option key={o.id} value={o.id}>{o.label}</option>)}</select></label>)}</div>
    {selected.length < 2 ? <div className="placeholder"><h2>Choose two handhelds</h2><p>Select from your collection or enter a wishlist model above.</p></div> : <>
      <div className="comparison-scroll" tabIndex={0} role="region" aria-label="Hardware specification comparison"><table className="comparison-table"><thead><tr><th scope="col">Specification</th>{selected.map(d => <th scope="col" key={d.id}>{d.label}</th>)}</tr></thead><tbody>{rows.map(row => {
        const different = new Set(row.values.filter(Boolean).map(v => v?.toLowerCase())).size > 1
        return <tr key={row.label} className={different ? 'comparison-different' : ''}><th scope="row">{row.label}{different && <small> · differs</small>}</th>{row.values.map((value,i) => <td key={selected[i].id}>{value ?? 'Unknown'}</td>)}</tr>
      })}<tr><th scope="row">Source</th>{selected.map(d => <td key={d.id}>{d.specs ? <a href={d.specs.source} target="_blank" rel="noreferrer">Catalogue source</a> : 'Unavailable'}</td>)}</tr></tbody></table></div>
      {selected.length===2 && <div className="placeholder"><h2>Do I need this?</h2><p>{comparable.length ? matching + ' of ' + comparable.length + ' known specification fields match exactly.' : 'Not enough shared specification data.'}</p><p>Matching text is not a performance or capability score. Differences may reflect variants or catalogue wording. Consider ergonomics, price and the games you want to play before buying.</p></div>}
    </>}
  </section>
}
