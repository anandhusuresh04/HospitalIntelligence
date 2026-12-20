import {query,Operations,Result,Row} from './client'
import {labs,options} from './registry'
export const paths=['/','/population','/operations','/finance','/reporting','/laboratory','/clinical','/facilities','/evidence']
export const titles=['Research Observatory','Population Observatory','Operational Intelligence','Financial Intelligence','Reporting Observatory','Investigation Laboratory','Clinical Observatory','Facility Inspection','Research & Evidence Library']
export const tabs=[['Stories','Scope'],['Eligibility','Coverage','Composition'],['Distribution','Weighting','Capacity','Stay','Anomalies'],['Margins','Deficits','Influence','Ownership'],[],['Catalogue','Experiment'],['Exposure','Ratings','Records'],['Operational flags'],['Library','Detail','Findings','Methods']]
export const cohorts=options['population.members'].cohort
export const metrics=options['population.coverage'].metric
export const labels:Record<string,string>={
 all:'Original',source:'Source-wide',restricted:'Restricted',provisional:'Provisional',sample:'Frozen sample',frame:'Draw frame',held:'Licence holds',diagnostic:'Reserved',licensed_pct:'Licensed-bed utilization',bed_days:'Licensed bed-days',beds:'Licensed beds',derived_alos:'Derived stay',published_alos:'Published stay',census:'Census days',rolling:'Four-quarter',annual:'Annual',omit_conflicts:'Omit conflicting controls',omit_arm_extremes:'Omit arm extremes',omit_106184008:'Omit one nonprofit',omit_above100:'Omit above 100%',omit_largest_weight:'Omit largest exposure',joint_all:'Joint eligibility',omit_kaiser:'Omit Kaiser',omit_top10_revenue:'Omit top ten by revenue',above_p10:'Above revenue p10',top10:'Top ten',top_decile:'Top tenth',trim10:'10% trimmed mean',std_gap:'Common revenue mix',weighted:'Exposure weighted',ramr:'Risk-adjusted mortality',income:'Operating income',net:'Net patient revenue',other:'Other revenue',margin:'Operating margin',expense:'Operating expenses'}
export const label=(v:string)=>labels[v]??v.replaceAll('_',' ').replace(/^./,x=>x.toUpperCase())
export const metricName=(v:string)=>v.split('.').map(label).join(' · ')
export const defaults={route:location.pathname,tab:0,cohort:'restricted',metric:'operations.beds',attribute:'teaching',product:'annual',field:'margin',scenario:'all',weight:'operations.licensed_pct',measure:'operations.licensed_pct',scheme:'primary',cut:'25',page:1,q:'',category:'all',phase:'',detail:'',finding:'Phase03.A1',experiment:8,choice:0,site:'',lineage:'',selection:'',slice:0}
export type Page=typeof defaults
export type Results=Record<string,Result>
export const labValues=(i:number)=>labs[i].baseline_first.split(' ')
export const pcts=['mean','median','weighted','trim10']
export const ownership=options['finance.ownership'].scenario
export const primary=['operations.beds','annual.margin','rolling.margin','comparison.margin','clinical.ramr']
export const families=['Population','Population','Operations','Operations','Operations','Finance','Finance','Finance','Finance','Reporting','Reporting','Clinical']
type Job=[keyof Operations,object]
export function jobs(p:Page):Record<string,Job>{
 const list:Record<string,Job>={}
 const add=(key:string,op:keyof Operations,args:object={})=>list[key]=[op,args]
 const story=(id:string)=>add(id,'evidence.finding',{id})
 const cover=(key:string,metric:string,cohort='restricted')=>add(key,'population.coverage',{metric,cohort})
 const {cohort,product,scenario,tab,page}=p
 const summary=(key:string,product:string,scenario='all')=>add(key,'finance.summary',{product,scenario})
 const weight=(key:string,metric:string,cohort='restricted',scenario='all')=>add(key,'operations.weight',{metric,cohort,scenario})
 const own=()=>ownership.forEach((scenario,i)=>add('v'+i,'finance.ownership',{scenario}))
 switch(paths.indexOf(p.route)){
 case 0:
  primary.forEach(m=>cover(m,m))
  if(!tab)story(['Phase03.A1','Phase02.F2','Phase03.D1','Phase03.F1'][p.choice])
  break
 case 1:
  if(tab===0){
   add('main','population.members',{cohort,page})
   for(const c of new Set(['restricted','source','provisional',cohort,...cohorts]))cover(c,p.metric,c)
   story('Phase02.F9')
  }else if(tab===1){
   const group=metrics.slice(p.slice*3,p.slice*3+3)
   const cols=Array.from(new Set(['source','provisional','restricted',cohort]))
   group.forEach(m=>cols.forEach(c=>cover(m+c,m,c)))
  }else{
   add('main','population.composition',{cohort,attribute:p.attribute})
   story('Phase02.F1')
  }
  break
 case 2:
  if(tab===0){
   add('main','operations.distribution',{metric:p.measure,cohort})
   weight('util','operations.licensed_pct',cohort)
   weight('alos','operations.derived_alos',cohort)
   if(cohort==='restricted')add('capacity','operations.capacity',{scheme:'primary'})
   if(cohort==='restricted')story('Phase02.F2')
  }
  if(tab===1){
   weight('main',p.weight,cohort,scenario)
   if(scenario!=='all')weight('original',p.weight,cohort)
  }
  if(tab===2){
   add('main','operations.capacity',{scheme:p.scheme})
   story('Phase03.D1')
  }
  if(tab===3){
   add('main','operations.stay',{cohort})
   add('rules','operations.rounding')
   weight('alos','operations.derived_alos',cohort)
   add('published','operations.distribution',{metric:'operations.published_alos',cohort})
   story('Phase03.D2')
  }
  if(tab===4)add('main','operations.anomaly',{page})
  break
 case 3:
  if(tab===0){
   add('main','finance.distribution',{metric:product+'.'+p.field,cohort})
   if(cohort==='restricted'){
    summary('summary',product,scenario)
    if(scenario!=='all')summary('original',product)
    if(scenario==='all')summary('other',product==='annual'?'rolling':'annual')
    if(scenario==='all')story(product==='annual'?'Phase02.F5':'Phase02.F6')
   }
  }else if(tab===3){own();story('Phase02.F12')}
  else{
   summary('summary',product)
   add('main',tab===1?'finance.deficit':'finance.influence',{product})
   story(tab===1?'Phase03.C2':'Phase03.C1')
  }
  break
 case 5:
  if(!tab){story('Phase03.E1');break}
  labValues(p.experiment).forEach((v,i)=>{
   const k='v'+i
   switch(p.experiment){
   case 0:cover(k,'operations.beds',v);break
   case 1:add(k,'population.composition',{cohort:v,attribute:'teaching'});break
   case 2:weight(k,'operations.licensed_pct','restricted',v);break
   case 3:add(k,'operations.capacity',{scheme:v});break
   case 4:add(k,'operations.stay',{cohort:v});break
   case 5:summary('main','rolling');break
   case 6:add('curve','finance.deficit',{product:'annual'});summary('main','annual');break
   case 7:add(k,'finance.influence',{product:v});summary('base'+i,v);break
   case 8:add(k,'finance.ownership',{scenario:v});break
   case 9:add(k,'reporting.screen',{threshold:v});break
   case 10:add('main','reporting.standard',{dimension:'revenue'});break
   case 11:add(k,'clinical.exposure',{cut:v});break
   }
  })
  break
 case 6:
  add('main','clinical.exposure',{cut:p.cut})
  add('rating','clinical.rating')
  cover('scope','clinical.ramr')
  story('Phase02.F11');story('Phase03.F1')
  break
 case 7:
  add('main','operations.anomaly',{page})
  story('Phase02.F2')
  break
 case 8:
  if(tab===2)story(p.finding)
  else add('main','evidence.catalog',{category:p.category,q:p.q,page})
 }
 return list
}
export async function loadData(j:Record<string,Job>,p:Page,s:AbortSignal){
 const results:Results={}
 const issue=async([key,[op,args]]:[string,Job])=>{
  results[key]=await query(op,args as Operations[keyof Operations],s,true)
 }
 await Promise.all(Object.entries(j).map(issue))
 if(p.route==='/evidence'&&p.phase&&results.main){
  // Resolve phase filtering against the entire ordered set, never a partial page.
  const firstPage=results.main
  if(firstPage.nextPage){
   const pages=Math.ceil(firstPage.eligible/firstPage.data.rows.length)
   for(let start=firstPage.nextPage;start<=pages;start+=4){
    const group=Array.from({length:Math.min(4,pages-start+1)},(_,i)=>start+i)
    const replies=await Promise.all(group.map(page=>query('evidence.catalog',{category:p.category,q:p.q,page},s)))
    group.forEach((page,i)=>{
     const reply=replies[i]
     if(reply.eligible!==firstPage.eligible||reply.nextPage!==(page===pages?null:page+1))throw Error('Catalogue pagination mismatch.')
     results['page'+page]=reply
    })
   }
  }
 }
 return results
}

export function sections(p:Page){
 const plan=jobs(p),index=paths.indexOf(p.route)
 const primary:typeof plan={},extra:typeof plan={}
 for(const [name,job] of Object.entries(plan)){
  const separate=index===0?job[0]==='evidence.finding'
   :index===1&&!p.tab?!['main',p.cohort,'source','restricted','provisional'].includes(name)
   :index===6?name==='main':false
  ;(separate?extra:primary)[name]=job
 }
 return {primary,extra}
}
