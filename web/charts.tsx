import {useLayoutEffect,memo,useRef,useState,KeyboardEvent as ReactKeyEvent} from 'react'
import {init,use} from 'echarts/core'
import {ScatterChart,LineChart} from 'echarts/charts'
import {GridComponent,TooltipComponent} from 'echarts/components'
import {SVGRenderer} from 'echarts/renderers'
import {fmt,Row} from './client'
import tokens from '../design/system/tokens.json'
use([ScatterChart,LineChart,GridComponent,TooltipComponent,SVGRenderer])
const c=tokens.color
export const Agreement=memo(function Agreement({rows,site,pick}:{rows:Row[],site:string,pick:(s:string)=>void}){
 const box=useRef<HTMLDivElement>(null)
 const [tip,setTip]=useState('')
 const bound=Math.ceil(Math.max(...rows.flatMap(r=>[Math.abs(+r.annual),Math.abs(+r.rolling)]))/5)*5+5
 const extent=Math.ceil(Math.max(...rows.map(r=>Math.abs(+r.delta))))+1
 const scatter=useRef<ReturnType<typeof init>|null>(null)
 useLayoutEffect(()=>{
  const el=box.current!
  const chart=init(el,undefined,{renderer:'svg'})
  scatter.current=chart
  const axis={type:'value',min:-bound,max:bound,axisLabel:{color:c.muted,fontSize:13,hideOverlap:true},splitLine:{lineStyle:{color:c.line}},axisLine:{show:true,lineStyle:{color:c.muted}}}
  chart.setOption({animation:false,textStyle:{fontFamily:tokens.typography.body},grid:{left:45,right:22,top:22,bottom:45},
   xAxis:axis,yAxis:axis,tooltip:{trigger:'item',renderMode:'richText',confine:true,enterable:true,formatter:(p:{dataIndex:number})=>describe(rows[p.dataIndex]).replaceAll(' · ','\n')},
   series:[{type:'line',silent:true,showSymbol:false,lineStyle:{color:c.muted,type:'dashed'},data:[[-bound,-bound],[bound,bound]]},
    {type:'scatter',clip:false,data:[]}]})
  chart.on('mouseover',p=>{if(p.seriesIndex===1)setTip(describe(rows[p.dataIndex]))})
  chart.on('mouseout',()=>setTip(''))
  chart.on('click',p=>{if(p.seriesIndex===1){pick(rows[p.dataIndex].site);setTip('')}})
  let alive=true
 const resize=()=>{if(alive&&(chart.getWidth()!==el.clientWidth||chart.getHeight()!==el.clientHeight))chart.resize()}
 const observer=new ResizeObserver(resize);observer.observe(el)
 document.fonts.ready.then(resize)
 const dismiss=(e:KeyboardEvent)=>{if(e.key==='Escape'){chart.dispatchAction({type:'hideTip'});setTip('')}}
 document.addEventListener('keydown',dismiss)
  return ()=>{alive=false;document.removeEventListener("keydown",dismiss);observer.disconnect();scatter.current=null;chart.dispose()}
 },[rows,bound,pick])
 useLayoutEffect(()=>{
  scatter.current?.setOption({series:[{},{data:rows.map(r=>({value:[+r.annual,+r.rolling],symbol:r.site===site?'diamond':'circle',
      symbolSize:r.site===site?19:8,z:r.site===site?10:0,itemStyle:{borderWidth:r.site===site?2:0,borderColor:c.ink,color:r.site===site?c.comparisonBlue:c.burgundy,opacity:r.site===site?1:.75}}))}]})
 },[rows,site,pick])
 const levels:number[][]=[]
 const points=rows.map(r=>{
  const x=36+648*(1+Number(r.delta)/extent)/2
  let y=0
  while(levels[y]?.some(a=>Math.abs(a-x)<7.8))y++
  ;(levels[y]??=[]).push(x)
  return {r,x,y}
 })
 const tall=Math.max(180,Math.max(...points.map(p=>p.y))*8+18)
 function describe(r:Row){return r.site+' · Annual '+fmt(r.annual)+'% · Four-quarter '+fmt(r.rolling)+'% · '+fmt(r.delta,2,true)+' pp'}
 const active=rows.find(r=>r.site===site)
 return <div className="split">
 <section><h2>Do margins agree?</h2><p>Four-quarter margin (%) ↑</p>
 <div ref={box} className="square" role="img" aria-label="Matched margins, dashed diagonal indicates equality. Use the paired table for individual values."/>
 <p>Annual margin (%) → · Dashed line marks equal margins.</p></section>
 <section><h2>Where do they differ?</h2><p>Four-quarter minus annual · percentage points</p>
 <svg className="signed" viewBox={'0 0 720 '+(tall+40)} role="group" aria-label="Signed differences by site">
 <path d={'M36 '+tall+'h648 M360 0V'+tall} stroke={c.muted}/>
 {[-extent,-extent/2,0,extent/2,extent].map((n,i)=><text key={i} x={36+162*i} y={tall+25} textAnchor="middle">{n}</text>)}
 {points.map(({r,x,y},i)=><circle key={r.site} role="button" aria-label={describe(r)} aria-pressed={site===r.site} tabIndex={site===r.site||(!active&&!i)?0:-1} cx={x} cy={tall-8-8*y} r={site===r.site?4.8:3.2}
 stroke={site===r.site?c.ink:'none'} fill={site===r.site?c.comparisonBlue:c.burgundy}
 onClick={()=>pick(r.site)} onFocus={()=>setTip(describe(r))} onBlur={()=>setTip('')} onMouseEnter={()=>setTip(describe(r))} onMouseLeave={()=>setTip('')}
 onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pick(r.site)}
 if(e.key.startsWith('Arrow')){e.preventDefault();const j=(i+rows.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%rows.length
 e.currentTarget.ownerSVGElement?.querySelectorAll('circle')[j]?.focus()}}}><title>{describe(r)}</title></circle>)}
 </svg><p className="note" aria-live="polite">{tip||(active?describe(active):'Select a pair on either plot or in the table. Points stack vertically to prevent overlap. Use the arrow keys and Enter to select a pair.')}</p>
 {active&&<p>Annual ID {active.annual_id}　/　Four-quarter ID {active.rolling_id}</p>}
 <h3>Reading the comparison</h3>
 <p className="range">Signed gaps span {fmt(Math.min(...rows.map(r=>+r.delta)),2,true)} to {fmt(Math.max(...rows.map(r=>+r.delta)),2,true)} pp.</p><p>Above the diagonal, the four-quarter product reports a higher margin. Distance along the horizontal strip gives the signed gap. Selection leaves the denominator intact.</p>
 </section></div>
})
// One tab stop per figure. Inspection never changes a population or a query.
function useInspection(labels:string[]){
 const [cursor,move]=useState(0),[hover,point]=useState(-1),[focus,read]=useState(-1),[pin,hold]=useState(-1)
 const active=hover>=0?hover:focus>=0?focus:pin
 function mark(i:number){
  const toggle=()=>hold(pin===i?-1:i)
  return {
   'data-mark':i,role:'button',tabIndex:cursor===i?0:-1,'aria-label':labels[i],'aria-pressed':pin===i,
   onFocus:()=>{move(i);read(i);point(-1)},onBlur:()=>read(-1),
   onMouseEnter:()=>point(i),onMouseLeave:()=>point(-1),onClick:toggle,
   onKeyDown:(e:ReactKeyEvent)=>{
    if(e.key==='Escape'){hold(-1);point(-1);read(-1);return}
    if(['Enter',' '].includes(e.key)){e.preventDefault();toggle();return}
    const next=({ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:labels.length-1} as Record<string,number>)[e.key]
    if(next===undefined)return
    e.preventDefault()
    e.currentTarget.closest('figure')?.querySelector<HTMLElement>('[data-mark="'+(next+labels.length)%labels.length+'"]')?.focus()
   }
  }
 }
 const tip=active>=0&&<span className="inspection" aria-hidden="true">{labels[active]}<small>{active===pin?'Pinned · Escape to clear':'Arrow keys to explore · Enter to pin'}</small></span>
 return {mark,tip}
}
function MobileKey({names,values}:{names:string[],values:string[]}){
 return <ol className="chart-key" aria-hidden="true">{names.map((name,i)=><li key={name}>{name}<b>{values[i]}</b></li>)}</ol>
}
export function Waterfall({r,a}:{r:Row,a:Row}){
 const values=[+a.annual,+r.net_pp,+r.other_pp,+r.expense_pp]
 let v=0
 const bars=values.map((delta,i)=>{const start=v;v+=delta;return [start,v]})
 bars.push([0,+a.rolling])
 const raw=(Math.max(...bars.flat())-Math.min(...bars.flat()))/4
 const factor=10**Math.floor(Math.log10(raw||1))
 const step=( [1,2,2.5,3,4,5,6,8,10].find(n=>n*factor>=raw)??10)*factor
 const lo=Math.floor(Math.min(...bars.flat())/step)*step,hi=Math.ceil(Math.max(...bars.flat())/step)*step
 const y=(x:number)=>48+(hi-x)*184/(hi-lo||1)
 const names=['Annual','Net patient','Other','Expense','Four-quarter']
 const sources=[a.annual,r.net_pp,r.other_pp,r.expense_pp,a.rolling]
 const units=['%',' pp',' pp',' pp','%']
 const {mark,tip}=useInspection(sources.map((v,i)=>'Site '+r.site+' · '+names[i]+(i===0||i===4?' margin ':' contribution ')+v+units[i]+' · one matched pair'))
 return <figure className="waterfall"><svg viewBox="-86 0 608 285" role="group" aria-label="Six-order decomposition of the margin gap. See exact values below.">
 {Array.from({length:Math.round((hi-lo)/step)+1},(_,i)=>lo+i*step).map((level,i)=><g key={i}>
 <text x="-3" y={y(level)+5} textAnchor="end" fill={c.muted}>{Number(level.toPrecision(5))}%</text>
 <path d={'M0 '+y(level)+'H510'} stroke={c.line} strokeDasharray="3 3"/>
 </g>)}
 <path d={'M8 '+y(0)+'H510'} stroke={c.muted}/>
 {bars.map(([a0,b],i)=>{
 const x=23+100*i,name=names[i],end=i===0||i===4
 const source=sources[i]
 return <g key={name} {...mark(i)}>
 <rect x={x-10} y="10" width="86" className="hit" height="267" fill="transparent" stroke="none"/>
 <rect x={x} width="66" y={Math.min(y(a0),y(b))} height={Math.abs(y(b)-y(a0))} fill={end?c.burgundy:b<a0?c.rose:c.comparisonBlue} stroke={b<a0?c.burgundy:"none"} strokeWidth={Math.min(1,Math.abs(y(b)-y(a0)))}/>
 {!end&&b!==a0&&Math.abs(y(b)-y(a0))<1&&<line x1={x} x2={x+66} y1={y(b)} y2={y(b)} stroke={b<a0?c.burgundy:c.comparisonBlue}/>}
 {i<4&&<path d={'M'+(x+66)+' '+y(b)+'h34'} stroke={c.muted} strokeDasharray="3 3"/>}
 <text className="direct" x={x+33} y={Math.min(y(a0),y(b))-11} fontWeight="bold" fill={!end&&b>a0?c.comparisonBlue:c.burgundy} textAnchor="middle">{fmt(source,i===2?3:2,!end)}{end?'%':' pp'}</text>
 <text className="direct" x={x+33} y="268" textAnchor="middle">{name}</text>
 <text className="index" x={x+33} y="268" textAnchor="middle">{i+1}</text></g>})}</svg>
 <MobileKey names={names} values={sources.map((v,i)=>fmt(v,i===2?3:2,i>0&&i<4)+units[i])}/>{tip}</figure>
}
export function Offset({v,count,gross}:{v:string,count:number,gross:string}){
 const n=Number(v)
 const [whole,fraction=""]=v.split(".")
 const remaining=100n*10n**BigInt(fraction.length)-BigInt(whole+fraction)
 const digits=remaining.toString().padStart(fraction.length+1,"0")
 const rest=fraction.length?digits.slice(0,-fraction.length)+"."+digits.slice(-fraction.length):digits
 const scope=' · '+count+' pairs'+(count===109?' after omitting ten largest':' · all matched')+' · '+gross+' pp gross'
 const {mark,tip}=useInspection(['Cancelled '+v+'%'+scope,'Remaining '+rest+'%'+scope])
 return <figure className="cancel">
 <figcaption>Share of gross movement</figcaption>
 <div><b {...mark(0)} style={{width:n+'%'}}>{fmt(v)}%</b><b {...mark(1)}>{fmt(rest)}%</b></div>
 <small>Cancelled<span>Remaining</span></small>{tip}</figure>
}

const ticks=[0,20,40,60,80,100]
export function Bridge({row,sizes}:{row:Row,sizes:string[]}){
 const names=['Annual','Product','Matched','Coverage','Full','Additional']
 const values=[row.annual,row.product_step,row.matched,row.composition_step,row.full,row.additional]
 const counts=[sizes[0],'',sizes[1],'',sizes[3],sizes[2]]
 const labels=values.map((v,i)=>counts[i]?names[i]+(i?' four-quarter':'')+' losses · '+losses(v,counts[i])+' / '+counts[i]+' · '+v+'%':
  names[i]+' step · '+v+' pp · '+(i===1?sizes[0]+' matched pairs':sizes[1]+' matched + '+sizes[2]+' additional'))
 const {mark,tip}=useInspection(labels)
 const printed=values.map((v,i)=>fmt(v,2,!counts[i])+(counts[i]?'%':' pp'))
 const y=(v:number)=>232-178*v/100
 return <figure className="bridge">
 <svg viewBox="0 0 670 288" role="group" aria-label="Operating loss frequencies from zero to 100 percent. Product and coverage changes in percentage points. Additional filings shown separately.">
 {ticks.map(level=><g key={level}>
 <text x={77} y={y(level)+5} textAnchor="end">{level}%</text>
 <path d={'M85 '+y(level)+'H662'} stroke={level?c.line:c.muted}/></g>)}
 <path d="M558 43V278" stroke={c.muted} strokeDasharray="3 4"/>
 {values.map((value,i)=>{
  const x=132+i*94+(i===5?22:0),arm=!!counts[i]
  const start=arm?232:y(+values[i-1]),end=y(+values[arm?i:i+1]),top=Math.min(start,end)
  return <g key={names[i]} {...mark(i)} textAnchor="middle">
   <rect x={x-44} width="88" className="hit" y="44" height="234" fill="transparent" stroke="none"/>
   {!arm&&<path d={'M'+(x-60)+' '+start+'h38M'+(x+22)+' '+end+'h38'} stroke={c.muted} strokeDasharray="4 2"/>}
   <rect x={x-(arm?34:22)} width={arm?68:44} y={top} height={Math.abs(start-end)} fill={arm?(i===2?c.comparisonBlue:c.burgundy):+value<0?c.burgundyHover:c.comparisonBlue}/>
   <text className="direct" x={x} y={top-12} fontWeight="bold">{printed[i]}</text>
   <text className="direct" x={x} y="256">{names[i]}</text>
   {arm&&<text className="direct" x={x} y="276">n = {counts[i]}</text>}
   <text className="index" x={x} y="272">{i+1}</text></g>
 })}
 </svg><MobileKey names={names} values={printed}/>{tip}
 <figcaption>First switch products within the matched group. Then include the additional four-quarter filings. Both steps refer to CY2024.</figcaption></figure>
}

// Only recover a count when the verified full-precision rate identifies one exact numerator.
export function losses(rate:string,size:string){
 const [w,d='']=rate.split('.')
 const base=100n*10n**BigInt(d.length)
 const product=BigInt(w+d)*BigInt(size)
 const count=(product+base/2n)/base
 const residual=product-count*base
 if(BigInt(size)<1n||count<0n||count>BigInt(size)||residual*residual*10n**18n>base*base)throw Error('Inconsistent loss count')
 return count.toString()
}
export function LossComparison({items}:{items:[string,string,string][]}){
 const {mark,tip}=useInspection(items.map(([label,v,n])=>label+' losses · '+losses(v,n)+' / '+n+' · '+v+'%'))
 return <figure className="comparison">
 <div className="plot">{ticks.map(level=><small key={level} style={{bottom:level+'%'}}>{level}%</small>)}{items.map(([label,v,n],i)=><div className="column" key={label} {...mark(i)}>
 <div className="level" style={{height:Number(v)+'%',background:i?c.burgundy:c.blush,color:i?c.canvas:c.ink}}>
 <b>{fmt(v)}%</b><span>{losses(v,n)} / {n}</span></div></div>)}</div>
 <figcaption>{items.map(([label])=><span key={label}>{label}</span>)}</figcaption>{tip}
 </figure>
}

export function CommonMix({observed,standard,sizes}:{observed:Row,standard:Row,sizes:string[]}){
 const arms=[['Matched',observed.matched,standard.std_match],['Additional',observed.additional,standard.std_other]]
 const max=100
 const {mark,tip}=useInspection(arms.map(([name,a,b],i)=>name+' four-quarter · '+losses(a,sizes[i])+' / '+sizes[i]+' · '+a+'% observed · '+b+'% common revenue mix'))
 return <figure className="mix">
 <figcaption>● Observed　<span>◆ Common revenue mix</span></figcaption>
 {arms.map(([name,a,b],i)=><div key={name} {...mark(i)}>
 <b>{name}</b><span>{fmt(a)}% → {fmt(b)}%</span>
 <svg viewBox="0 0 400 32" role="img" aria-label={name+' observed '+fmt(a)+' percent, standardized '+fmt(b)+' percent'}>
 <path stroke={c.line} d="M10 16H390"/>
 <line x1={10+380*Number(a)/max} y1={10} x2={10+380*Number(b)/max} y2={22} stroke={c.muted} strokeWidth={2}/>
 <circle cx={10+380*Number(a)/max} cy="10" r="6" fill={c.burgundy}/>
 <path d="M0 -7L7 0L0 7L-7 0Z" transform={'translate('+(10+380*Number(b)/max)+' 22)'} fill={c.canvas} stroke={c.comparisonBlue} strokeWidth={3}/>
 </svg></div>)}
 <small>0%<span>{max}%</span></small>{tip}</figure>
}

