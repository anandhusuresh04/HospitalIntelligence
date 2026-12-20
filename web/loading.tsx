import {Page,paths,titles} from './data'

const headings=[
 ['Research summary','Research stories'],
 ['Cohort explorer','Metric-by-cohort eligibility','Population composition'],
 ['Operational distribution','Exposure weighting','Capacity composition','Length of stay','Operational flags'],
 ['Operating-loss frequency','Deficit concentration','Influence','Ownership comparison'],
 ['Reporting agreement','Discrepancy screening','Component anatomy','Population selection'],
 ['Research questions','Experiment comparison'],
 ['Exposure & observed outcomes','Publisher classification','Aggregate record inspection'],
 ['Operational observations'],
 ['Evidence library','Evidence detail','Research findings','Methods & checks']
]
function Lines({n=3}:{n?:number}){
 return <div className="ink-lines" aria-hidden="true">{Array.from({length:n},(_,i)=><i key={i}/>)}</div>
}
export function SummarySpace(){
 return <div className="await-counts" aria-hidden="true">{[1,2,3,4].map(i=><Lines key={i} n={2}/>)}</div>
}
export function Awaiting({p}:{p:Page}){
 const index=paths.indexOf(p.route)
 const table=index>=7||index===1&&p.tab===1||index===2&&p.tab===4
 const name=headings[index][p.tab]??titles[index]
 return <div className="awaiting" data-loading={p.route}>
 <span className="check-label" role="status">Checking sources for {titles[index]}…</span>
 {!index&&<SummarySpace/>}
 <div className="spread-page" aria-busy="true" aria-label={name}>
 <div className="wait-index"><span className="eyebrow">Research scope</span><Lines n={5}/></div>
 <section><h2>{name}</h2><Lines n={2}/>
 {!table&&<div className="wait-plots" aria-hidden="true"><div/><div/></div>}
 <div className="wait-rows" aria-hidden="true">{Array.from({length:table?7:3},(_,i)=><Lines key={i}/>)}</div>
 </section><div className="wait-evidence"><h3>Evidence & context</h3><Lines n={6}/></div>
 </div></div>
}
