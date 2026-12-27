// UI capability ceilings. The server session and role grants remain authoritative.
const StaffAccess=(()=>{
  const base=['find','reports','warn','bugs','logos'];
  const expanded=[...base,'names','ban','ideas','charts','verify'];
  const tools=k=>k==='admin'?base:k==='mod'?expanded:[];
  function role(){
    if(!Account.online||!Account.me)return '';
    if(Account.me.official===true)return 'owner';
    if(News.panel('mod'))return 'mod';
    return News.panel('admin')?'admin':''
  }
  const names={owner:'Owner',admin:'Admin',mod:'Moderator'};
  const title=()=>names[role()]||'Staff';
  function ceiling(key,granted){
    if(!Array.isArray(granted))return [];
    return tools(key).filter(tool=>granted.includes(tool))
  }
  // Shortcuts open the existing player search, with only the chosen action.
  // No shortcut can take an action without selecting a player first.
  const tasks={
    warn:['warn','Warn a player','mail','adwn'],
    resolve:['reports','Close reports','shield','addn'],
    reset:['names','Reset a name','acct','adrn'],
    verify:['verify','Verification','badge','advf'],
    lift:['ban','Lift a ban','lock','adbk'],
    suspend:['ban','Short ban','clock','adbn1']
  };
  const shortcuts=can=>Object.entries(tasks).filter(([,task])=>can(task[0])&&can('find reports names'))
    .map(([key,[,name,icon]])=>[key,icon,'',name,'player safety']);
  function mark(p){
    const m=p?.ms2||{};
    if(p?.of===true&&(p.name||p.n)==='Mr. Croaks')return 'owner';
    if(m.s==='a'||m.s==='m')return m.s;
    return ''
  }
  return {role,tools,ceiling,title,tasks,shortcuts,mark}
})();
