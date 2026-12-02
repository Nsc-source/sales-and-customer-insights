// Local adaptive recommendation engine. No remote model or executable updates.
const AdaptiveQA = (()=>{
 const signature=t=>JSON.stringify([t.category,t.target,t.scenario]);
 function learn(data,prior={}){
  const current=Object.fromEntries(data.tests.map(t=>[signature(t),t.status]));
  const old=prior.snapshot||{}, seen=prior.scans||0, feedback=prior.feedback||{};
  const added=seen?Object.keys(current).filter(k=>!(k in old)):[];
  const removed=seen&&!data.limited&&!prior.limited?Object.keys(old).filter(k=>!(k in current)):[];
  const changed=Object.keys(current).filter(k=>k in old&&current[k]!==old[k]);
  for(const t of data.tests){const k=signature(t), f=feedback[k]||0;t.priority=t.status==='FAIL'||changed.includes(k)?'High':added.includes(k)||f>0?'High':f<0?'Low':'Normal';t.learning=changed.includes(k)?'Status changed':added.includes(k)?'New check':f>0?'Useful feedback':f<0?'Low relevance feedback':'Baseline';}
  for(const k of removed){const [,target,scenario]=JSON.parse(k);data.tests.push({id:`TC-${String(data.tests.length+1).padStart(3,'0')}`,category:'Regression',target,scenario:'Review missing check: '+scenario,expected:'Confirm removal or layout change is intentional',actual:'Previously detected check no longer found',status:'BLOCKED',priority:'High',learning:'Layout change'});}
  data.agent={scans:seen+1,added:added.length,removed:removed.length,changed:changed.length,feedback:Object.keys(feedback).length};
  return {scans:seen+1,snapshot:current,limited:data.limited,feedback};
 }
 return {signature,learn};
})();