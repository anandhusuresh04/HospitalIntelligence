import {useState,ReactNode} from 'react'
import {Result,Row,first,fmt,den} from './client'
import {label} from './data'
import {Grid,Raw,Open} from './main'

export function Exact({r,open,name='Inspect method'}:{r:Result,open:Open,name?:string}){
 return <div className="exact"><button onClick={()=>open(r,'Method')}>{name} ↗</button><Raw r={r}/></div>
}
type Datum=[string,string,string?]
const num=(v:string,u:string)=>u==='USD'?Number(v).toLocaleString('en-US',{maximumFractionDigits:2}):fmt(v,2,u==='pp')
function useMarks(labels:string[]){
 const [pinned,pin]=useState(-1),[cursor,move]=useState(0),[hover,preview]=useState(-1)
 const at=hover>=0?hover:pinned
 function mark(i:number){
  return {tabIndex:cursor===i?0:-1,role:'button','aria-label':labels[i],'aria-pressed':i===pinned,
   onFocus:()=>{move(i);preview(i)},onBlur:()=>preview(-1),onMouseEnter:()=>preview(i),onMouseLeave:()=>preview(-1),
   onClick:()=>{pin(pinned===i?-1:i);move(i)},
   onKeyDown:(e:React.KeyboardEvent)=>{
    if(e.key==='Escape'){pin(-1);preview(-1);return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();pin(pinned===i?-1:i);return}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    e.preventDefault()
    const n=labels.length,j=e.key==='Home'?0:e.key==='End'?n-1:(i+n+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))%n
    e.currentTarget.closest('figure')?.querySelectorAll<HTMLElement>('[role=button]')[j]?.focus()
   }}
 }
 return {mark,at,pinned,tip:<figcaption aria-live="polite">{at>=0?(pinned===at?'Pinned · ':'')+labels[at]:'Inspect a mark with the pointer or arrow keys. Enter pins the value.'}</figcaption>}
}
function useSeries(data:Datum[],unit:string,context:string,active:number,select?:(i:number)=>void,scenario=false){
 const labels=data.map(([name,v,n],i)=>[name,v+' '+unit,n,context,i===active?'Current scenario':''].filter(Boolean).join(' · '))
 const {mark,tip,pinned}=useMarks(labels)
 const detail=<>{tip}<div className="access-series"><table><caption>{context||'Chart values'} · {unit}</caption>
 <thead><tr><th>Observation</th><th>Exact value</th><th>Scope</th></tr></thead>
 <tbody>{data.map(([name,v,n],i)=><tr key={i}><th scope="row">{name}</th><td>{v} {unit}</td><td>{n||context}{i===active?' · selected':''}</td></tr>)}</tbody></table></div></>
 const action=pinned>=0&&select&&(!scenario||pinned!==active)?<button className="mark-action" onClick={()=>select(pinned)}>{scenario?'Use scenario':'Inspect evidence'} · {data[pinned][0]} ↗</button>:null
 return {mark,detail,action}
}
export function Points({data,unit,active=-1,percent=false,select,context=''}:{data:Datum[],unit:string,active?:number,percent?:boolean,select?:(i:number)=>void,context?:string}){
 const vs=data.map(x=>+x[1]),lo=percent?0:Math.min(0,...vs),hi=percent?100:Math.max(0,...vs)
 const x=(v:number)=>4+92*(v-lo)/(hi-lo||1)
 const {mark,detail,action}=useSeries(data,unit,context,active,select,active>=0)
 return <><figure className="dot-rows"><div className="scale"><span>{fmt(lo)} {unit}</span><span>{fmt(hi)} {unit}</span></div>
 {data.map(([name,v,n],i)=><button type="button" key={i} {...mark(i)} data-current={i===active}>
 <span>{name}<small>{n}</small></span><svg className="axis" aria-hidden="true"><line x2="100%" y1="50%" y2="50%" stroke="var(--line)"/><line x1={x(0)+'%'} x2={x(0)+'%'} y2="100%" stroke="var(--his-color-muted)" strokeDasharray="3 2"/><circle cx={x(+v)+'%'} cy="50%" r={active===i?8:6} stroke="var(--paper)" strokeWidth="1.5" fill={active===i?'var(--blue)':'var(--wine)'}/>{i===active&&<circle r="3" cx={x(+v)+'%'} cy="50%" fill="white"/>}</svg>
 <strong>{num(v,unit)} {unit}</strong></button>)}{detail}</figure>{action}</>
}
export function Bars({data,max=100,unit='%',onSelect,context='',active=-1}:{data:Datum[],max?:number,unit?:string,onSelect:(i:number)=>void,context?:string,active?:number}){
 const {mark,detail,action}=useSeries(data,unit,context,active,onSelect,active>=0)
 return <><figure className="hbars">{data.map(([k,v,n],i)=><button key={i} {...mark(i)} data-current={i===active}>
 <span>{k}<small>{n}</small></span><svg aria-hidden="true" viewBox="0 0 200 24" preserveAspectRatio="none"><rect width="200" height="24" fill="var(--quiet)"/><rect width={200*Number(v)/max} height="24" fill={i%2?'var(--blue)':'var(--wine)'}/></svg>
 <b>{unit==='%'?fmt(v):v}{unit}</b></button>)}
 <small>Scale from 0 to {max}{unit}</small>{detail}</figure>{action}</>
}
export function Range({r}:{r:Result}){
 const a=first(r),u=r.units.find(x=>x.column==='median')!.unit
 const keys=['min','q1','median','q3','max','mean'],names=['Minimum','Lower quartile','Median','Upper quartile','Maximum','Mean']
 const {mark,tip}=useMarks(keys.map((k,i)=>names[i]+' · '+a[k]+' '+u+' · n = '+a.n))
 const lo=Math.min(0,+a.min),hi=Math.max(0,+a.max),x=(v:string)=>32+480*(+v-lo)/(hi-lo||1)
 return <figure className="range-plot">
 <div className="spread"><span>Median <strong>{num(a.median,u)}</strong></span><span>Mean <strong>{num(a.mean,u)}</strong></span><small>{u} · n = {a.n}</small></div>
 <svg viewBox="0 0 544 148" role="group" aria-label="Five-number range, median tick and mean diamond">
 <path d={'M'+x('0')+' 36V118'} stroke="var(--his-color-muted)" strokeDasharray="4 3"/><text x={x('0')} y="136" textAnchor="middle">0</text>
 <path d={'M'+x(a.min)+' 70H'+x(a.max)} stroke="var(--wine)" strokeWidth="2"/>
 <rect x={x(a.q1)} y="49" width={x(a.q3)-x(a.q1)} height="42" fill="var(--quiet)" stroke="var(--wine)"/>
 {keys.map((k,i)=><g {...mark(i)} key={k} transform={'translate('+x(a[k])+',70)'}>
 <rect x="-7" width="14" y="-28" height="56" fill="transparent"/>
 {i===5?<path d="M0 -10L10 0L0 10L-10 0Z" fill="var(--blue)" stroke="white"/>:<path d="M0 -20V20" stroke="var(--wine)" strokeWidth={i===2?5:2}/>}</g>)}
 <text x="28" y="28">Min {num(a.min,u)}</text><text x="516" y="28" textAnchor="end">Max {num(a.max,u)}</text></svg>
 <small>Middle 50%　{num(a.q1,u)} to {num(a.q3,u)}　│ Median　◆ Mean</small>{tip}</figure>
}
export function Decomposition({r}:{r:Result}){
 const a=first(r),v=[0,+a.between,+a.between + +a.within],lo=Math.min(...v),hi=Math.max(...v)
 const x=(n:number)=>12+(n-lo)*476/(hi-lo||1)
 const {mark,tip}=useMarks(['between','within'].map(k=>label(k)+' sizes · '+a[k]+' pp · '+a.n+' joint sites · '+(r.params as Row).scheme))
 return <figure className="decomp"><svg viewBox="0 0 500 86" role="group" aria-label={'Between '+a.between+' and within '+a.within+' percentage points'}>
 {[0,1].map(i=><rect {...mark(i)} key={i} x={x(Math.min(v[i],v[i+1]))} y={i?41:12} width={Math.abs(x(v[i+1])-x(v[i]))} height="28" fill={i?'var(--blue)':'var(--wine)'}/>)}
 <path d={'M'+x(0)+' 4V76'} stroke="currentColor"/></svg><p>Between sizes {fmt(a.between,2,true)} pp　·　Within sizes {fmt(a.within,2,true)} pp</p>{tip}</figure>
}
export function Curve({r}:{r:Result}){
 const rows=r.data.rows,n=r.eligible,x=(i:number)=>42+i*448/n,y=(v:string)=>214-1.85*(+v)
 const {mark,tip}=useMarks(rows.map(a=>'First '+a.position+' of '+n+' · '+a.cumulative+'% of $'+a.total))
 return <figure className="curve"><svg viewBox="0 0 508 254" role="group" aria-label="Cumulative gross deficit share by filing position">
 {[0,25,50,75,100].map(v=><g key={v}><text x="37" y={y(String(v))+5} textAnchor="end">{v}%</text><path d={'M42 '+y(String(v))+'H490'} stroke="var(--line)"/></g>)}
 <path d={'M42 214'+rows.map(a=>'H'+x(+a.position)+'V'+y(a.cumulative)).join('')} stroke="var(--wine)" strokeWidth="2" fill="none"/>
 {Array.from(new Set([Math.ceil(n/10),10,n])).map(i=><g key={i}><path d={'M'+x(i)+' 214V'+y(rows[i-1].cumulative)} stroke="var(--blue)" strokeDasharray="3 3"/><text x={x(i)} y={i===10?250:232} textAnchor="middle">{i}</text></g>)}
 {rows.map((a,i)=><circle {...mark(i)} key={i} cx={x(i+1)} cy={y(a.cumulative)} r="3" fill="var(--wine)"/>)}</svg>{tip}</figure>
}
export function Influence({r}:{r:Result}){
 const rows=r.data.rows,keys=['delta_mean','delta_median','delta_weighted','delta_loss_pct']
 const marks=keys.flatMap((k,i)=>rows.map(a=>({i,a,k})))
 const max=Math.max(...marks.map(m=>Math.abs(+m.a[m.k])))
 const {mark,tip,at}=useMarks(marks.map(({a,k})=>a.site+' · '+k.replaceAll('_',' ')+' '+a[k]+' pp · '+a.category+' · '+r.product+' · baseline n = '+r.eligible))
 return <figure className="influence"><svg viewBox="0 0 540 242" role="group" aria-label="Change from baseline after each single omission">
 <path d="M310 14V202" stroke="var(--ink)" strokeDasharray="3 3"/>
 {['Mean','Median','Weighted','Loss rate'].map((v,i)=><g key={v}><text x="0" y={42+i*48}>{v}</text><path d={'M95 '+(37+i*48)+'H525'} stroke="var(--line)"/></g>)}
 {marks.map(({a,k,i},j)=><circle key={j} {...mark(j)} cx={310+215*Number(a[k])/max} cy={37+i*48} r={at===j?7:3.5} stroke={at===j?'var(--ink)':'none'} fill={at===j?'var(--blue)':'var(--wine)'} opacity={at===j?1:.55}/>)}
 <text x="94" y="227">−{fmt(max)} pp</text><text x="310" y="227" textAnchor="middle">0</text><text x="530" y="227" textAnchor="end">+{fmt(max)} pp</text></svg>{tip}</figure>
}
export function Ring({r,open}:{r:Result,open:Open}){
 const a=r.data.totals![0],counts=[a.better,a.expected,a.worse],names=['Better','As Expected','Worse']
 const {mark,tip,at,pinned}=useMarks(counts.map((v,i)=>names[i]+' · '+v+' of '+a.n+' reportable HF records · publisher rating'))
 const colors=['var(--wine)','var(--quiet)','var(--blue)']
 return <><figure className="ring"><svg viewBox="0 0 140 140" aria-label="Publisher ratings" role="img">
 {counts.map((v,i)=><circle key={i} r="54" cx="70" cy="70" transform="rotate(-90 70 70)" fill="none" stroke={colors[i]} strokeWidth={at===i?31:26} pointerEvents="visiblePainted" onMouseEnter={mark(i).onMouseEnter} onMouseLeave={mark(i).onMouseLeave} onClick={mark(i).onClick} pathLength={+a.n} strokeDasharray={v+' '+a.n} strokeDashoffset={-counts.slice(0,i).reduce((s,v)=>s+(+v),0)}/>)}
 <text x="70" y="70" textAnchor="middle" style={{fontSize:24,fontWeight:700}}>{a.n}</text><text x="70" y="87" textAnchor="middle">records</text></svg>
 <div>{counts.map((v,i)=><button key={i} {...mark(i)}><i style={{background:colors[i]}}/>{names[i]} <b>{v}</b></button>)}</div>{tip}</figure>{pinned>=0&&<button className="mark-action" onClick={()=>open(r,names[pinned])}>Inspect publisher evidence ↗</button>}</>
}
