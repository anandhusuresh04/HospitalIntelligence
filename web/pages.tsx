import {ReactNode} from 'react'
import {Context,go} from './atlas'
import {Result,Row,first,fmt,den} from './client'
import {titles,paths,primary,label,metricName,cohorts,metrics,ownership,pcts,labValues,families,Page} from './data'
import {options,findings,labs,definitions} from './registry'
import {Grid,Pending,Icon,Open,Detail,Raw} from './main'
import {Range,Curve,Influence,Bars,Points,Ring,Exact,Decomposition} from './figures'

export const interpretations=[
 'The certified intersection of operations, finance and clinical records is zero. Whether the underlying institutions are ultimately comparable remains unknown.',
 'Eligibility belongs to a particular measure and cohort. The 28-site frozen sample sits inside the draw frame. Both reserved diagnostic sites sit outside it.',
 'Licensed bed-days measure exposure to licensed capacity. Staffed capacity is unknown. High utilization and exposure discrepancies remain in the original population.',
 'Annual and four-quarter filings cover the same year. Coverage and reporting boundaries differ. The low-revenue ownership contrast is descriptive and sensitive to individual filings.',
 '',
 'Each experiment holds the stated scope fixed. A change under an approved alternative describes sensitivity. It cannot establish a causal effect.',
 'Small case counts limit what zero can tell us. The statewide reference and the publisher’s rating answer different questions.',
 'The unit is a single source record. A matching identifier cannot certify that two products describe the same institutional boundary.',
 'The archive identifies evidence by stable key. Release validation covers the frozen edition. File contents and unrestricted document access remain protected.'
]
const pct=(v:string)=>fmt(v)+'%'
const pp=(v:string)=>fmt(v,2,true)+' pp'
const caption=(x:string)=>label(x.split('.').at(-1)!)
const number=(n:number)=>String(n).padStart(2,'0')
type Pair=[string,string|number]
function Stats({items}:{items:Pair[]}){
 return <div className="head-stats">{items.map(([k,v])=><div key={k}><strong>{v}</strong><span>{k}</span></div>)}</div>
}
export function Headline({p,d,main}:Context){
 const idx=paths.indexOf(p.route),x=first(main),a=d.summary&&first(d.summary),u=d.util&&first(d.util)
 const t=d.rating?.data.totals?.[0]
 if(idx===0)return <div className="seal">California<br/>2024</div>
 if(idx===1&&p.tab===0)return <><div className="eyebrow">Eligible records · {metricName(p.metric)}</div>
 <div className="quick">{['source','provisional','restricted'].map(c=><div key={c}>{label(c)}<strong>{d[c].eligible}</strong></div>)}</div><small>Each column uses its own registry base</small></>
 if(idx===5&&p.tab)return <div className="thesis"><div className="eyebrow">{families[p.experiment]} · Experiment {number(p.experiment+1)}</div><h2>{labs[p.experiment].question}</h2><p>{labs[p.experiment].interpretation}</p></div>
 let items:Pair[]=[['Eligible '+main.grain,main.eligible]]
 if(u)items=[['Eligible sites',u.n],['Site mean',pct(u.mean)],['Median',pct(u.median)],['Bed-day weighted',pct(u.weighted)],['Stay · median',fmt(first(d.alos).median)+' d']]
 else if(a)items=[['Filings',a.n],['Operating loss',pct(a.loss_pct)],['Loss filings',a.negative],['Median margin',pct(a.median)]]
 else if(t)items=[['Reportable HF institutions',t.n],['Institutions with zero observed deaths',t.zero_death],['Above reference',t.above_reference],['Above, rated as expected',t.above_expected]]
 else if(idx===5)items=[['Experiments',labs.length],['Research themes',new Set(families).size],['Findings',findings.length]]
 else if(idx===8)items=[[p.tab===2?'Selected finding':'Current matches',p.phase&&p.tab!==2?Object.values(d).flatMap(a=>a.data.rows).filter(x=>x.phase===p.phase).length:main.eligible],['Research findings',findings.length],['Metric contracts',metrics.length]]
 else if(idx===7)return <div className="thesis"><div className="eyebrow">Purpose</div><h3>One source, one period</h3><p>Review utilization flags and provenance. Native records and identity search are unavailable.</p></div>
 else if(idx===1)items=[['Cohorts',cohorts.length],['Metrics',metrics.length],['Coverage checks',metrics.length*cohorts.length]]
 else if(idx===3&&p.tab===3&&x)items=[['Investor filings',x.investor],['Nonprofit filings',x.nonprofit],['Mean gap',pp(x.mean_gap)]]
 else if(idx===2&&p.tab===2)items=[['Joint sites',x.n],['Between sizes',pp(x.between)],['Within sizes',pp(x.within)]]
 else if(idx===2&&p.tab===1){const unit=p.weight.endsWith('_pct')?'%':' d';items=[['Sites',x.n],['Site mean',fmt(x.mean)+unit],['Weighted',fmt(x.weighted)+unit]]}
 return <><div className="eyebrow">{a?label(p.product)+' · '+label(p.scenario):idx===2?label(main.cohort)+' · Operations':'Research scope'}</div><Stats items={items}/></>
}
function Pick({name,items,value,set,show=label}:{name:string,items:readonly string[],value:string,set:(s:string)=>void,show?:(s:string)=>string}){
 return <label className="pick">{name}<select aria-label={name} value={value} onChange={e=>set(e.target.value)}>{items.map(v=><option value={v} key={v}>{show(v)}</option>)}</select></label>
}
function Notes({c,r=c.main,children}:{c:Context,r?:Result,children?:ReactNode}){
 return <aside className="margin"><h3>Evidence & context</h3>{children}
 {['Sources','Method','Meaning','Validation','Limits'].map((x,i)=><button key={x} onClick={()=>c.open(r,x)}><Icon name={x}/><span>{['Sources','Methods','Population','Validation','Restrictions'][i]}<small>{[r.product,r.operation,r.cohort,r.release,'Conditions of use'][i]}</small></span>›</button>)}</aside>
}
function Story({r,open,full=false}:{r:Result,open:Open,full?:boolean}){
 const x=first(r)
 return <article className="story"><div className="eyebrow">{x.id} · {x.strength}</div><h3>{x.question}</h3>
 <p>{x.id==='Phase03.A1'?x.result.replace(/^(\d+) (\d+) (\d+) (\d+) exceed ([\d.]+) (\d+) (\d+) (\d+)\./,'$1 pairs exceed $5 pp, $2 exceed $6 pp, $3 exceed $7 pp and $4 exceed $8 pp.'):x.id==='Phase03.E1'?x.result.replace('pair fraction','across investor–nonprofit observation combinations, ties counted at half weight'):x.result}</p>{full&&<><p><b>Population</b>　{x.population}</p><p><b>Method</b>　{x.method}</p></>}<small>{x.limitation}</small>
 <button onClick={()=>open(r,x.id)}>Inspect finding ↗</button></article>
}
function Related({c}:{c:Context}){
 const r=Object.values(c.d).filter(x=>x.operation==='evidence.finding').sort((a,b)=>first(a).id.localeCompare(first(b).id))
 return <>{r.map(x=><Story key={first(x).id} r={x} open={c.open}/>)}</>
}
function Pager({p,change,main}:Context){
 return <div className="pager"><button disabled={p.page===1} onClick={()=>change({page:p.page-1})}>← Previous</button><small>Page {p.page} · {main.eligible} results</small>
 <button disabled={!main.nextPage} onClick={()=>change({page:main.nextPage!})}>Next →</button></div>
}
const icons=['Explore','Selection','Screen','Agreement','Anatomy','Method','Verify','Sources','Meaning']
function Home(c:Context){
 const {p,d,open}=c
 const stories=['Phase03.A1','Phase02.F2','Phase03.D1','Phase03.F1']
 const featured=d[stories[p.choice]]
 return <><div className="ribbon">{primary.map((m,i)=><button key={m} onClick={()=>open(d[m],metricName(m))}><strong>{d[m].eligible}</strong>
 {['Sites with bed data','Annual margins','Four-quarter margins','Matched financial reporting pairs','Reportable HF'][i]}<small>{['Eligible sites','Eligible filings','Eligible filings','Same year','HF institutions'][i]} · restricted</small></button>)}
 <div><strong>0</strong>Certified across all three domains<small>Comparability unresolved</small></div></div>
 <div className="spread-page"><aside className="directory"><div className="eyebrow">Modules</div>{paths.slice(1).map((r,i)=><button id={'module-'+(i+1)} key={r} onClick={()=>go(r)}><Icon name={icons[i+1]}/>{titles[i+1]}</button>)}</aside>
 <section><h2>{p.tab?'Research scope by measure':'Module landscape & research stories'}</h2>
 {p.tab?<><p>The restricted population is a registry definition. Each row applies a separate eligibility screen.</p>
 <Grid title="Restricted coverage" cols={['Measure','Registry','Source eligible','Restricted eligible']} rows={primary.map(m=>[<button onClick={()=>open(d[m])}>{metricName(m)} ↗</button>,den(d[m],'registry_sites'),den(d[m],'source_eligible'),d[m].eligible])}/>
 <p>Follow the eligibility branches to compare provisional and restricted coverage, review exclusions and inspect each denominator.</p><button onClick={()=>go('/population')}>Explore eligibility →</button></>:
 <><p>Follow a research domain or select a question to inspect its evidence.</p>
 <div className="story-layout"><div className="orbit"><svg aria-hidden="true" viewBox="0 0 300 300"><circle cx="150" cy="150" r="110" stroke="var(--line)" fill="none"/>{paths.slice(1).map((r,i)=><circle key={r} cx="150" cy="150" r="87" transform={'rotate('+(i*45-111)+' 150 150)'} stroke={i%2?'var(--blue)':'var(--wine)'} strokeWidth="17" fill="none" strokeDasharray="63 548"/>)}</svg><h3>Hospital<br/>Intelligence<br/><small>CY2024</small></h3>
 {['Population','Operations','Finance','Reporting','Laboratory','Clinical','Facilities','Evidence'].map((s,i)=><button key={s} onClick={()=>go(paths[i+1])} style={{left:50+42*Math.sin(i*Math.PI/4)+'%',top:50-42*Math.cos(i*Math.PI/4)+'%'}}>{s}</button>)}</div>
 <div><div className="story-tabs">{stories.map((id,i)=><button key={id} aria-pressed={p.choice===i} onClick={()=>c.change({choice:i})}>{id.split('.')[1]}</button>)}</div>
 {featured?<Story r={featured} open={open}/>:<Pending/>}<button className="solid" onClick={()=>go(paths[[4,2,2,6][p.choice]],{tab:[1,1,2,0][p.choice]})}>Explore analysis →</button></div></div></>}
 </section>{p.tab||featured?<Notes c={c} r={p.tab?d[primary[0]]:featured}/>:<aside className="margin"><h3>Evidence & context</h3><Pending/></aside>}</div></>
}
function Population(c:Context){
 const {p,d,change,open,main:r}=c,x=first(r)
 const members=p.tab===0,composition=p.tab===2
 const choose=(cohort:string)=>change({cohort,page:1})
 const columns=Array.from(new Set(['source','provisional','restricted',p.cohort]))
 const metric=<Pick name="Measure" items={metrics} value={p.metric} show={metricName} set={metric=>change({metric,slice:Math.floor(metrics.indexOf(metric as typeof metrics[number])/3)})}/>
 const group=metrics.slice(p.slice*3,p.slice*3+3)
 const focus=members?d[p.cohort]:composition?r:d[p.metric+p.cohort]
 const branch=(k:string)=><button key={k} onClick={()=>choose(k)} aria-pressed={p.cohort===k}><span>{label(k)}</span><b>{d[k]?den(d[k],'registry_sites'):<span aria-label="Checking count">…</span>}</b></button>
 return <><div className="spread-page"><aside className="directory"><div className="eyebrow">Population</div>
 {composition?<><Pick name="Attribute" items={options['population.composition'].attribute} value={p.attribute} set={attribute=>change({attribute})}/><Pick name="Cohort" items={options['population.composition'].cohort} value={p.cohort} set={choose}/><p>Only sites with an operations record enter the composition base.</p></>:
 <>{metric}<Pick name="Cohort" items={cohorts} value={p.cohort} set={choose}/><p>10 cohort definitions</p><p>38 measures</p><p>380 verified combinations</p></>}</aside>
 <section><h2>{members?'Cohort explorer':composition?'Composition by '+label(p.attribute):'Metric-by-cohort eligibility'}</h2>
 {members?<><p>Registry identifiers on each branch. Review flags overlap and must be read separately.</p>
 <div className="branches"><div className="tree"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 8V59M25 91V59H75V70" fill="none" stroke="var(--wine)" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg>{branch('source')}{branch('provisional')}{branch('restricted')}<div>{branch('frame')}{branch('diagnostic')}</div>{branch('sample')}</div>
 <div><div className="eyebrow">Review & exclusion flags</div>{['specialist','mixed','unresolved','excluded'].map(branch)}
 <h3>{label(p.cohort)} · {r.eligible}</h3><p>{x.rule.replaceAll('_',' ')}</p><button onClick={()=>open(r,'Limits')}>Eligibility limits ↗</button></div></div></>:
 composition?<><p>{label(p.cohort)} · {r.eligible} sites with operations data</p><Bars context={r.eligible+' sites · '+label(p.cohort)} data={r.data.rows.map(a=>[a.group,a.percent,a.n+' sites'])} onSelect={i=>open(r,r.data.rows[i].group)}/><Exact r={r} open={open}/></>:
 <><p>Eligible records by measure. Select any count to inspect its base, funnel stages and exclusions.</p>
 <Grid title="Eligible records" cols={['Metric',...columns.map(label)]} rows={group.map(m=>[metricName(m),...columns.map(k=><button className="cell" aria-pressed={p.metric===m&&p.cohort===k} onClick={()=>open(d[m+k],metricName(m)+' · '+label(k))}>{d[m+k].eligible}</button>)])}/>
 <div className="pager"><button disabled={!p.slice} onClick={()=>change({slice:p.slice-1,metric:metrics[(p.slice-1)*3]})}>← Previous</button><small>Measures {p.slice*3+1}–{p.slice*3+group.length} of 38</small><button disabled={p.slice>=12} onClick={()=>change({slice:p.slice+1,metric:metrics[(p.slice+1)*3]})}>Next →</button></div></>}
 {!composition&&<div className="note"><h3>{metricName(p.metric)} · {label(p.cohort)}</h3>
 <p>{focus.eligible} eligible records from {den(focus,'registry_sites')} registry identifiers. {den(focus,'source_eligible')} eligible across the source.</p>
 <Exact r={focus} open={open}/></div>}
 </section><Notes c={c} r={focus}/></div>
 {members&&<details><summary>Members & recorded reasons · {r.eligible} identifiers</summary><Grid title="Historical registry" cols={['Site','Original screen','Hold','Selection']} rows={r.data.rows.map(a=>[a.site,label(a.original),a.hold?label(a.hold):'—',a.selection?label(a.selection):'—'])}/><Pager {...c}/><button onClick={()=>open(r)}>Inspect membership</button></details>}
 <Related c={c}/></>
}
function Base({p,change}:Context){
 return <Pick name="Cohort" items={options['operations.distribution'].cohort} value={p.cohort} set={cohort=>change({cohort,scenario:'all'})}/>
}
function Weight({r,open}:{r:Result,open:Open}){
 const a=first(r),u=(r.params as Row).metric==='operations.licensed_pct'
 return <><h3>{u?'Licensed-bed utilization':'Derived length of stay'}</h3>
 <Points context={a.n+' sites · '+label(r.cohort)} data={[['Site mean',a.mean,a.n+' sites'],['Median',a.median],['Weighted',a.weighted,a.base_sum+' '+(u?'licensed bed-days':'discharges')]]} unit={u?'%':'days'} select={i=>open(r,['Site mean','Site median','Exposure weighted'][i])}/>
 <p>Weighted minus site mean　<b>{fmt(a.gap,2,true)} {u?'pp':'days'}</b></p><Exact r={r} open={open}/></>
}
function Anomalies(c:Context){
 const {main:r,open}=c
 return <><p>CY2024 operations · {r.eligible} eligible observations with utilization above 100% or a known nonzero exposure difference. Flags prompt review. They do not establish poor performance, poor clinical quality or regulatory violations. Native records are withheld.</p>
 <Grid title="Source-wide flags · site order" cols={['Site','Licensed use','Above 100%','Δ bed-days','Lineage']} rows={r.data.rows.map(a=>[a.site,pct(a.licensed_pct),String(a.above100)==='true'?'True':String(a.above100)==='false'?'False':'Unavailable',a.exposure_difference??'Unavailable',a.lineage])}/>
 <p>Δ bed-days compares reported exposure with 366 times licensed beds. The source-wide screen retains flagged values.</p><Exact r={r} open={open}/></>
}
function Operations(c:Context){
 const {p,d,main:r,open,change}=c,x=first(r)
 const select=(tab:number)=>change({tab,cohort:tab===4?'source':'restricted',scenario:'all'})
 const groups=['Distribution','Weighting','Capacity','Stay','Anomalies']
 return <><div className="spread-page"><aside className="directory"><div className="eyebrow">Research topics</div>
 {['Distribution','Exposure weighting','Size composition','Length of stay','Operational flags'].map((v,i)=><button aria-pressed={p.tab===i} key={v} onClick={()=>select(i)}><Icon name={icons[i+1]}/>{v}</button>)}
 {!p.tab&&<Pick name="Distribution measure" items={options['operations.distribution'].metric} show={caption} value={p.measure} set={measure=>change({measure})}/>}{![2,4].includes(p.tab)&&<Base {...c}/>}</aside><section aria-label={groups[p.tab]}>
 {p.tab===0&&<>
 <h2>How does weighting change utilization?</h2>
 <p className="dek">Each site contributes equally to the mean. The weighted estimate gives each licensed bed-day equal influence.</p>
 <div className="duet use"><section><h3>{caption(p.measure)} · distribution</h3>
 <Range r={r}/><Exact r={r} open={open}/></section>
 <section><Weight r={d.util} open={open}/></section></div>
 {p.cohort==='restricted'&&<div className="duet anatomy"><section><h3>Where the weighting gap comes from</h3>
 <Decomposition r={d.capacity}/><Exact r={d.capacity} open={open}/></section>
 <section className="annotation"><div className="eyebrow">Size composition</div>
 <strong>{pp(first(d.capacity).between)}</strong><p>of the {pp(first(d.capacity).gap)} gap falls between size bands. The split uses {d.capacity.eligible} sites with joint eligibility.</p>
 <button onClick={()=>select(2)}>Compare size definitions →</button></section></div>}
 <details className="companion"><summary>Derived stay · {fmt(first(d.alos).weighted)} days per discharge</summary><Weight r={d.alos} open={open}/></details></>}
 {p.tab===1&&<><h2>Equal sites or equal exposure?</h2><div className="controls"><Pick name="Weighted measure" items={options['operations.weight'].metric} show={caption} value={p.weight} set={weight=>change({weight,scenario:'all'})}/>
 <Pick name="Sensitivity" items={options['operations.weight'].scenario} value={p.scenario} set={scenario=>change({scenario})}/></div>
 <Weight r={r} open={open}/>{d.original&&<div className="note"><h3>Original population</h3><Weight r={d.original} open={open}/></div>}<button onClick={()=>go('/laboratory',{tab:1,experiment:2})}>Investigate licensed exposure →</button></>}
 {p.tab===2&&<><h2>How much of the gap is between sizes?</h2><Pick name="Size definition" items={options['operations.capacity'].scheme} value={p.scheme} set={scheme=>change({scheme})}/>
 <p>Restricted joint sample · {x.n} sites. Cut points in licensed beds　<b>{x.cuts.replaceAll('|',' · ')}</b>. Sites tied at a cut stay in the lower band ({x.tied_at_cut} tied).</p>
 <Decomposition r={r}/><Stats items={[[ 'Site mean',pct(x.mean)],['Weighted',pct(x.weighted)],['Total gap',pp(x.gap)]]}/><Exact r={r} open={open}/><button onClick={()=>go('/laboratory',{tab:1,experiment:3})}>Compare all five schemes →</button></>}
 {p.tab===3&&<><h2>Length of stay · large minus small</h2><p>Mean and median differences in days under approved tail omissions. Counts refer to remaining small sites.</p>
 <Points context={label(p.cohort)+' · large minus small'} unit="days" data={r.data.rows.filter(a=>a.band==='stress').flatMap(a=>[[label(a.group)+' · mean',a.mean_gap,a.n+' small'],['Median · '+label(a.group),a.median_gap,a.n+' remaining small sites']] as [string,string,string?][])} select={()=>open(r)}/><Exact r={r} open={open}/>
 <div className="twin"><div><Weight r={d.alos} open={open}/></div><div><h3>Published stay</h3><Range r={d.published}/><Exact r={d.published} open={open}/></div></div>
 <h3>Rounding reconstruction · fixed source-wide pairs</h3><p>Mismatch counts among {d.rules.eligible} complete pairs. These checks cannot identify the publication rule.</p>
 <Bars context={d.rules.eligible+' complete pairs'} data={Object.entries(first(d.rules)).filter(([k])=>k!=='n').map(([k,v])=>[label(k),v])} max={d.rules.eligible} unit=" sites" onSelect={()=>open(d.rules)}/><Exact r={d.rules} open={open}/></>}
 {p.tab===4&&<><h2>Operational flags</h2><Anomalies {...c}/></>}
 </section><Notes c={c}/></div><Related c={c}/></>
}
function Ownership(c:Context){
 const {p,d,open,change}=c
 const i=p.route==='/finance'?ownership.indexOf(p.scenario as typeof ownership[number]):p.choice
 const r=d['v'+i],x=first(r)
 const choose=(j:number)=>change(p.route==='/finance'?{scenario:ownership[j]}:{choice:j})
 return <><h2>Mean operating margin difference</h2><p>Investor minus nonprofit · lowest revenue band · restricted four-quarter filings</p>
 {ownership.every((_,j)=>d['v'+j].status==='OK')&&<Points context="Four-quarter · band 1 · investor minus nonprofit" unit="pp" active={i} select={choose} data={ownership.map((v,j)=>{const a=first(d['v'+j]);return [label(v),a.mean_gap,a.investor+' vs '+a.nonprofit+' filings']})}/>}
 {x&&<div className="note"><h3>{label(ownership[i])}</h3><p>Mean gap <b>{pp(x.mean_gap)}</b>　·　Median gap <b>{pp(x.median_gap)}</b></p>
 <p>Empirical superiority is <b>{fmt(Number(x.probability)*100)}%</b> across all investor–nonprofit observation combinations. Each tie receives half credit ({x.ties} ties). {x.public} public filings sit outside both arms.</p>
 <small>The low-band contrast is fragile. These descriptive omissions establish neither a general ownership effect nor a confirmed paradox.</small></div>}
 <Exact r={r} open={open}/></>
}
function Finance(c:Context){
 const {p,d,open,change,main:r}=c,s=d.summary,a=s&&first(s)
 const inputs=options['finance.summary']
 return <><div className="spread-page"><aside className="directory"><div className="eyebrow">Analysis controls</div>
 {p.tab===3?<><h3>Four-quarter</h3><p>Revenue band 1</p><Pick name="Ownership scenario" items={ownership} value={p.scenario} set={scenario=>change({scenario})}/></>:<Pick name="Filing product" items={inputs.product} value={p.product} set={product=>change({product,field:'margin',scenario:'all',cohort:'restricted'})}/>}
 {!p.tab&&<><Base {...c}/><Pick name="Financial field" items={['margin','income','expense','revenue','net','other']} value={p.field} set={field=>change({field})}/>
 {s&&<Pick name="Margin sensitivity" items={inputs.scenario} value={p.scenario} set={scenario=>change({scenario})}/>}</>}
 <p>Full-year filings · California · 2024</p>
 <button onClick={()=>go('/laboratory',{tab:1,experiment:p.tab+5})}><Icon name="Explore"/>Open experiment →</button></aside>
 <section>{!p.tab&&<>
 {s?<><div className="duet finance-main"><section>
 <h2>Operating-loss frequency</h2><p className="dek">Share of eligible filings with negative operating income and positive revenue.</p>
 <Bars context="Restricted filings · CY2024" data={[s,d.original??d.other].map(o=>[d.original?label((o.params as Row).scenario):label(o.product),first(o).loss_pct,first(o).negative+' of '+first(o).n])} onSelect={i=>open(i?(d.original??d.other):s)}/>
 <div className="annotation"><b>{label(p.product)} · {label(p.scenario)}</b><p>{a.negative} loss filings and {a.zero} with zero income among {a.n} eligible filings.</p></div>
 <Exact r={d.original??d.other} open={open} name={d.original?'Original filing base':label(d.other.product)+' base'}/>
 </section><section><h2>Margin estimators</h2><p className="dek">{label(p.product)} · {label(p.scenario)} · {a.n} eligible filings</p>
 <Points context={label(p.product)+' · '+label(p.scenario)+' · '+a.n+' eligible filings'} unit="%" data={pcts.map(k=>[k==='weighted'?'Revenue weighted':label(k),a[k]])} select={()=>open(s)}/><Exact r={s} open={open} name="Estimator method"/>
 </section></div>
 <div className="reading"><p>{d.original?'The sensitivity applies to the selected product only. The distribution below retains the full original cohort.':'Both filing products cover 2024. Changes in which filings qualify can move loss frequency independently of the product definition.'}</p>
 {!d.original&&<button onClick={()=>go('/reporting',{tab:3})}>Inspect population selection →</button>}</div></>:<p className="note">Loss scenarios require the restricted cohort. This distribution uses the selected cohort.</p>}
 <div className="financial-range"><h3>{caption(p.field)} distribution</h3><p>{label(p.product)} · {label(p.cohort)} · original observations, including extremes</p><Range r={r}/><Exact r={r} open={open}/></div></>}
 {p.tab===1&&<><h2>How concentrated are gross deficits?</h2><p>Cumulative share by descending loss magnitude · {a.negative} loss filings among {a.n} margins</p><Curve r={r}/>
 <Stats items={[[ 'Top ten',pct(a.def_top10)],['Top tenth',pct(a.def_top_decile)]]}/><p>The top tenth rounds up to a whole filing. Total gross deficit　{'$'+Number(a.def_total).toLocaleString('en-US')}</p><Exact r={r} open={open}/><Exact r={s} open={open} name="Inspect financial base"/></>}
 {p.tab===2&&<><h2>What changes with a single omission?</h2><p>Each dot is the result after one omission minus the full estimate, in percentage points.</p>
 <Influence r={r}/><Exact r={r} open={open}/><Stats items={[[ 'Baseline mean',pct(a.mean)],['Median',pct(a.median)],['Loss rate',pct(a.loss_pct)]]}/><Exact r={s} open={open} name="Inspect original estimates"/>
 <p className="note">An omission key identifies a sensitivity calculation. Native reporting tuples are unavailable from this series.</p></>}
 {p.tab===3&&<Ownership {...c}/>}</section><Notes c={c} r={p.tab===3?d['v'+ownership.indexOf(p.scenario as typeof ownership[number])]:s??r}/></div>
 <Related c={c}/></>
}
function LabSeries(c:Context){
 const {p,d,open,change,main}=c,e=p.experiment,values=labValues(e),i=p.choice
 const row=(r:Result)=>r.data.rows.find(a=>e===1?a.group==='Yes':e===4?a.group==='omit_0':e===11?a.arm==='below':true)!
 const unit=['records','%','%','pp','days','%','%','%','pp','pairs','pp','%'][e]
 const measure=['Eligible licensed-bed records','Teaching share among sites with operations','Bed-day weighted utilization','Between-size contribution','Mean stay gap · large minus small','Four-quarter operating margin','Share of gross deficit','Mean margin before omissions','Mean gap','Pairs strictly above cutoff','Loss frequency · additional minus matched','Zero deaths below the case cutoff'][e]
 if(e===8)return <Ownership {...c}/>
 if(!values.every((v,j)=>(d['v'+j]??main).status==='OK'))return <p className="note">Comparison withheld. No common support or available value.</p>
 const series=values.map((v,j):[string,string,string]=>{
  const r=d['v'+j]??main,a=row(r),n='n = '+r.eligible
  switch(e){
   case 0:return [label(v),String(r.eligible),den(r,'registry_sites')+' registry IDs']
   case 1:return [label(v),a.percent,a.n+' of '+a.any_operations]
   case 2:return [label(v),a.weighted,n]
   case 3:return [label(v),a.between,pp(a.within)+' within · '+n]
   case 4:return [label(v),a.mean_gap,fmt(a.median_gap)+' d median gap · '+a.n+' small']
   case 5:return [v==='weighted'?'Revenue weighted':label(v),a[v],n]
   case 6:return [label(v),a['def_'+v],a.negative+' loss filings']
   case 7:return [label(v),first(d['base'+j]).mean,n]
   case 9:return [v+' pp',a.above,a.missed+' of '+a.flips+' reversals missed']
   case 10:return [label(v),a[v],n]
   default:return ['Below '+v+' cases',a.zero_pct,a.zeros+' of '+a.n]
  }
 })
 const selected=row(main)
 return <><h2>{measure}</h2><p>Baseline　<b>{series[0][0]}</b> · {series[0][2]}</p>
 {[1,9,11].includes(e)?<Bars active={i} context={e===9?main.eligible+' pairs':measure} data={series} max={e===9?main.eligible:100} unit={e===9?' pairs':'%'} onSelect={choice=>change({choice})}/>:<Points context={measure} data={series} unit={unit} select={choice=>change({choice})} active={i} percent={e===6}/>}
 <div className="note"><h3>{series[i][0]} · {fmt(series[i][1],e===0||e===9?0:2,unit==='pp')} {unit}</h3><p>{series[i][2]} · {labs[e].interpretation}</p>
 {e===2&&<p>Site mean {pct(selected.mean)} · weighting gap {pp(selected.gap)}</p>}
 {e===3&&<Decomposition r={main}/>}
 {e===7&&<><p>Compare these single-omission shifts in pp with the selected product’s full mean above.</p><Influence key={i} r={main}/><Exact r={d['base'+i]} open={open} name="Full estimates"/></>}
 {e===9&&<p>{selected.detected} detected · {selected.missed} missed · {selected.nonflip_above} above without reversal</p>}
 {e===11&&<p>At least {values[i]} cases　{main.data.rows.find(a=>a.arm==='at_least')!.zeros} zero-death reports among {den(main,'at_least')}.</p>}</div>
 {e===6&&<><Curve r={d.curve}/><Exact r={d.curve} open={open} name="Inspect concentration"/></>}
 <Exact r={main} open={open}/></>
}
function Laboratory(c:Context){
 const {p,d,change,open,main}=c,e=p.experiment,lab=labs[e]
 const choose=(experiment:number)=>change({experiment,choice:0,tab:1})
 const values=labValues(e)
 return !p.tab?<div className="spread-page"><aside className="directory"><div className="eyebrow">Themes</div>
 {['All',...new Set(families)].map(f=><button key={f} aria-pressed={(p.category==='all'?'All':p.category)===f} onClick={()=>change({category:f==='All'?'all':f})}>{f}</button>)}</aside>
 <section><h2>Research questions</h2><p>Choose one assumption to investigate. Each comparison starts at the accepted baseline.</p>
 <div className="catalogue">{labs.map(({id,question,fixed},i)=>(p.category==='all'||families[i]===p.category)&&<button key={id} onClick={()=>choose(i)} id={'experiment-'+id}><strong>{number(i+1)}</strong>
 <span><small>{families[i]} · {label(id)}</small>{question}<small>Baseline · {label(labValues(i)[0])}　/　{label(fixed)}</small></span>→</button>)}</div></section>
 <aside className="margin"><h3>Featured investigation</h3><Story r={d['Phase03.E1']} open={open}/><button onClick={()=>choose(8)}>Investigate ownership →</button><button onClick={()=>choose(4)}>Stay sensitivity →</button><button onClick={()=>choose(10)}>Revenue mix →</button></aside></div>:
 <div className="spread-page"><aside className="directory"><Pick name="Experiment" items={labs.map(a=>a.id)} value={lab.id} set={id=>choose(labs.findIndex(x=>x.id===id))}/>
 <div className="eyebrow">{label(lab.changing)} alternatives</div>{values.map((v,i)=><button id={'choice-'+i} aria-pressed={i===p.choice} key={v} onClick={()=>change({choice:i})}>{label(v)}{e===9?' pp':e===11?' cases':''}{i?'':' · baseline'}</button>)}
 <button onClick={()=>change({choice:0})}>Reset baseline</button><button onClick={()=>change({tab:0,choice:0})}>← Catalogue</button></aside>
 <section><LabSeries {...c}/></section>
 <Notes c={c}><div className="note"><h3>Held fixed</h3><p>{lab.fixed.replaceAll('_',' ')}</p>{e===8&&<><h3>Scenario results</h3>{values.map((v,i)=><p key={v}>{label(v)}　<b>{first(d['v'+i])?pp(first(d['v'+i]).mean_gap):'Withheld'}</b></p>)}</>}<p>{main.eligible} {main.grain}</p><small>{lab.interpretation}</small></div></Notes></div>
}
function Clinical(c:Context){
 const {p,d,open,change}=c,r=d.main,a=d.rating,t=a.data.totals![0]
 const matrix=<div className="clinical-matrix"><h3>Risk-adjusted mortality vs publisher rating</h3><p className="dek">California reference · 2.5%　/　Select a count for its method.</p>
 <Grid title="Reportable HF records" cols={['vs 2.5%','Better','As Expected','Worse','All','Zero deaths']} rows={a.data.rows.map(x=>[label(x.side),...['Better','As_Expected','Worse','n','zeros'].map(k=><button className="cell" onClick={()=>open(a,'Method')}>{x[k]}</button>)])}/>
 <div className="reading"><p><b>{t.above_expected} of {t.above_reference}</b> institutions above the reference received an “As Expected” rating. A threshold alone cannot reproduce the publisher’s rating or determine care quality.</p></div><Exact r={a} open={open}/></div>
 const exposure=!r?<Pending/>:<><h3>Zero observed deaths by volume</h3><p className="dek">Share of reporting institutions within each arm</p><Bars context="Reportable HF · zero observed deaths" data={r.data.rows.map(x=>[label(x.arm)+' '+p.cut,x.zero_pct,x.zeros+' of '+x.n])} onSelect={i=>open(r,label(r.data.rows[i].arm)+' '+p.cut+' cases')}/><Exact r={r} open={open}/></>
 const ratings=<><h3>Publisher ratings</h3><Ring r={a} open={open}/><small>All {t.n} reportable institutions, independent of the exposure cutoff.</small></>
 return <><div className="spread-page"><aside className="directory"><div className="eyebrow">Heart failure</div>
 <Pick name="Case cutoff" value={p.cut} items={options['clinical.exposure'].cut} set={cut=>change({cut})}/><p>Counts equal to the cutoff enter the upper arm.</p>
 <button onClick={()=>open(d.scope,'Method')}>RAMR coverage · {d.scope.eligible} ↗</button>
 <button onClick={()=>go('/laboratory',{tab:1,experiment:11})}>Compare all cutoffs →</button></aside>
 <section><h2>{['Exposure vs observed outcomes','Publisher classification','Aggregate record inspection'][p.tab]}</h2>
 {p.tab===2&&<p className="note">Only aggregate cells are authorized. They carry no individual native lineage. Individual records remain restricted.</p>}
 {!p.tab?<><p className="clinical-lead"><b>{t.zero_death} of {t.n}</b> institutions reported zero observed deaths. Case volume helps interpret this count.</p><div className="duet outcomes"><section>{exposure}</section><section>{ratings}</section></div>{matrix}</>:<>{p.tab===1&&ratings}{matrix}{exposure}</>}
 <p>Observed deaths are counts. The publisher’s risk-adjusted mortality rate and rating are separate fields. The selected volume cutoff affects only the exposure arms.</p></section>
 <Notes c={c} r={p.tab||!r?a:r}/></div><Related c={c}/></>
}
function Facilities(c:Context){
 const {main:r,p,open,change}=c,x=first(r)

 return <><div className="spread-page"><aside className="directory"><div className="eyebrow">Facility access</div><h3><Icon name="Limits"/>Restricted</h3>
 <p>Identity search and the full source index are deferred. No name lookup or cross-product match is available.</p><button onClick={()=>go('/operations',{tab:4,cohort:'source'})}>Operational flags →</button>
 <button onClick={()=>open(r,'Limits')}>Disclosure rules ↗</button></aside>
 <section><h2>Operational observations</h2><p className="note">Source records are available only in the authorized local edition. Public inspection is limited to the reported flags below.</p>
 <Anomalies {...c}/></section><Notes c={c}><small>No unrestricted facility records.</small></Notes></div>
 <h3>Research context · population-level weighting</h3><Related c={c}/></>
}
function Library(c:Context){
 const {main:r,change,p,d,open}=c
 const all=Object.values(d).flatMap(a=>a.data.rows).filter(a=>!p.phase||a.phase===p.phase)
 const selected=all.find(a=>a.key===p.detail)
 const filter=(patch:Partial<Page>)=>change({page:1,detail:'',tab:0,...patch})
 const pick=(key:string)=>change({tab:1,detail:key})
 const detail=selected?<><h3>{selected.title}</h3><p>{selected.phase} · {selected.category} · {selected.status}</p><Detail id={selected.key}/><button onClick={()=>open(r,'Validation')}>Catalog validation ↗</button></>:<p>Select a stable key in the catalogue to inspect its disclosure status.</p>
 if(p.tab===2)return <div className="spread-page"><aside className="directory"><Pick name="Research finding" value={p.finding} items={findings.map(x=>x.id)} set={finding=>change({finding})}/></aside>
 <section><h2>{findings.find(x=>x.id===p.finding)?.title}</h2><Story r={r} open={open} full/>
 {findings.map(x=><button className="entry" key={x.id} aria-pressed={p.finding===x.id} onClick={()=>change({finding:x.id})}>{x.id}　{x.title}</button>)}</section><Notes c={c}/></div>
 const categories=options['evidence.catalog'].category
 return <><div className="phases">{['','Phase00','Phase00B','Phase01','Phase02','Phase03'].map((v,i)=><button key={v} aria-pressed={p.phase===v} onClick={()=>filter({phase:v})}>{v||'All phases'}<small>{['Catalogue','Foundation','Design','Eligibility','Analysis','Deep research'][i]}</small></button>)}</div>
 <div className="spread-page library"><aside className="directory"><div className="eyebrow">Archive index</div>{categories.map((v,i)=><button key={v} aria-pressed={p.category===v} onClick={()=>filter({category:v})}><Icon name={icons[i%9]}/>{v==='all'?'All evidence':label(v)}</button>)}</aside>
 <section>{p.tab===3?<><h2>Definitions & traceability</h2><p>Choose a category to inspect the catalogue. Checks record validation evidence. Receipts identify manifests, replay and checkpoint records where catalogued.</p>
 {['cohorts','contracts','methods','checks','receipts','governance'].map(v=><button key={v} onClick={()=>filter({category:v,q:'',phase:''})}>{label(v)} →</button>)}
 {Object.entries(definitions).map(([id,a])=><details key={id}><summary>{a.test} · {metricName(id)}</summary><p>{a.method}</p></details>)}</>:
 <><h2>Evidence library</h2><form autoComplete="off" onSubmit={e=>{e.preventDefault();filter({q:String(new FormData(e.currentTarget).get('term')).trim()})}}>
 <label>Search titles and keys<input key={p.q} name="term" defaultValue={p.q} maxLength={80}/></label><button className="solid">Search</button><button type="button" onClick={()=>filter({q:'',phase:'',category:'all'})}>Clear filters</button></form>
 <p role="status">{all.length?(p.phase?all.length:r.eligible)+' entries · key ascending':p.phase==='Phase00'?'No Phase00 entries are catalogued. Phase00B is a separate source.':'No evidence matches these filters.'}</p>
 {p.tab===1&&<div className="note">{detail}</div>}
 {!!all.length&&<Grid title="Authorized catalogue" cols={['Title & key','Phase','Type','Status']} rows={all.map(a=>[<button className="library-entry" aria-pressed={a.key===p.detail} onClick={()=>pick(a.key)}>{a.title}<small>{a.key}</small></button>,a.phase,a.category,a.status])}/>}
 {!p.phase&&<Pager {...c}/>}</>}</section>
 {p.tab===1?<Notes c={c}/>:<aside className="margin"><h3>Evidence detail</h3>{detail}<button onClick={()=>change({tab:2})}>Research findings →</button><button onClick={()=>change({tab:3})}>Methods & checks →</button></aside>}</div></>
}
export function Content(c:Context){
 const View=[Home,Population,Operations,Finance,Home,Laboratory,Clinical,Facilities,Library][paths.indexOf(c.p.route)]
 return <View {...c}/>
}
