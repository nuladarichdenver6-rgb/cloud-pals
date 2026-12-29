// Eight accessible hit targets embedded in a different scene for each clue.
const ScoutMap=(()=>{
 const icons=[
  '<path fill="#ffcf39" d="M30 5 37 20 55 23 42 36 45 54 30 45 14 54 18 36 5 23 23 20Z"/><path stroke="#fff6b0" d="M29 15 25 25 16 27"/>',
  '<path fill="#ff7d81" d="M30 53Q-9 29 11 12Q22 4 30 18Q39 4 50 13Q68 30 30 53Z"/><path stroke="#ffe4c8" d="M14 23Q14 16 20 16"/>',
  '<path fill="#b26d42" d="m27 29 7-1 3 25H22Z"/><path fill="#ff7465" d="M7 28Q14 5 30 6Q47 6 54 28Q58 39 30 37Q3 39 7 28Z"/><g fill="#fff4dd" stroke="none"><circle cx="17" cy="26" r="5"/><circle cx="30" cy="15" r="5"/><circle cx="42" cy="27" r="6"/></g>',
  '<path fill="#adc8fa" d="M8 38Q2 8 35 7Q57 9 54 35L49 45Q22 59 8 38Z"/><path fill="none" stroke="#fff0fa" stroke-width="6" d="M45 40C13 54 6 18 30 17C46 16 46 37 31 34Q24 33 28 27"/>',
  '<path stroke="#59582a" fill="#7bd268" d="M12 48Q0 12 52 6Q58 52 12 48Z"/><path fill="none" d="M6 55 40 20M26 36 38 35M21 41 20 29"/>',
  '<path fill="#ffbc47" d="M7 22Q20 20 24 32V14H43L40 32Q53 37 50 48Q30 57 10 45Z"/><path fill="#f98570" d="M41 16 54 20 41 24Z"/><circle fill="#ffd454" cx="31" cy="17" r="12"/><circle cx="35" cy="14" r="2"/><path fill="#ff9a3b" d="M42 22 54 20 43 15Z"/><path fill="#ffda69" d="M17 33Q34 27 35 40Q22 48 17 33Z"/>',
  '<path fill="#fb99cb" d="M30 25C8-8-5 18 15 32C0 52 24 58 30 36C36 58 60 52 45 32C65 18 52-8 30 25Z"/><path fill="none" d="M30 41V24L22 13M30 24 39 13"/><g fill="#fff9bf" stroke="none"><circle cx="15" cy="20" r="5"/><circle cx="45" cy="20" r="5"/></g>',
  '<path fill="#86ddec" d="M5 16 21 22 30 7 40 22 55 16 49 45H11Z"/><path fill="#ffcb45" d="M10 42H50V51H10Z"/><circle fill="#fff5d3" cx="30" cy="31" r="6"/>'
 ];
 const scenes=[['#91d6f3','#fff1c4','#83cba3','#b3e18e','#71c6dd'],['#ffb3ac','#ffe195','#cb90b7','#efb078','#85bcde'],['#6159a7','#c9baf0','#666baf','#95b4eb','#8683d0']];
 const positions=[[10,37],[34,29],[61,38],[87,28],[20,75],[43,67],[67,78],[90,68]];
 function field(id,step){
  const [sky,light,far,grass,water]=scenes[step];
  const scene='<svg aria-hidden="true" viewBox="0 0 560 240" preserveAspectRatio="none"><defs><linearGradient id="daySky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient></defs>'+
    '<path fill="url(#daySky)" d="M0 0h560v240H0z"/><circle fill="#fff4b7" cx="'+[410,262,100][step]+'" cy="51" r="30"/>'+
    '<g fill="#fff9e9" opacity=".9">'+[22,222,443].map((x,i)=>'<path transform="translate('+x+' '+[25,56,20][i]+')" d="M0 14Q0 3 13 6Q23-15 41 2Q51-2 56 6Q76 6 70 17H5Z"/>').join('')+'</g>'+
    '<path fill="'+far+'" d="M0 112Q48 42 110 105Q165 17 245 109Q315 54 362 117Q477 24 560 96V235H0Z"/>'+
    '<path fill="'+water+'" d="M0 135H560V240H0Z"/>'+
    '<path fill="'+grass+'" d="M0 119Q140 61 316 147Q202 161 328 240H0ZM560 126Q470 76 331 141Q430 174 366 240H560Z"/>'+
    '<path stroke="#fff4c6" stroke-width="7" fill="none" stroke-linecap="round" d="M287 158h36m-13 29h38m-7 30h12"/>'+
    [12,118,282,441,545].map((x,i)=>'<g transform="translate('+x+' '+[88,70,83,49,66][i]+')"><path stroke="#986642" stroke-width="10" d="M0 30v60"/><path fill="'+(step===2?'#4c6593':'#369f85')+'" d="M0 0Q-37 16-26 52Q-6 75 27 53Q39 21 0 0Z"/><path fill="#fff5b6" opacity=".45" d="M-18 34Q0-6 17 26Q0 10-18 34"/></g>').join('')+
    '<g fill="'+far+'">'+[0,40,92,148,233,405,467,525,557].map(x=>'<circle cx="'+x+'" cy="248" r="'+(39+x%15)+'"/>').join('')+'</g>'+
    '<g fill="#fff8d2">'+Array.from({length:24},(_,i)=>'<circle cx="'+(i*89%560)+'" cy="'+(i*31%212+12)+'" r="'+(i%4+1)+'"/>').join('')+'</g></svg>';
  return '<div class="scMap">'+scene+positions.map(([x,y],i)=>{
   const n=(i*(step*2+3)+id+step*3)%8;
   return '<button type="button" style="left:'+x+'%;top:'+y+'%" data-find="'+n+'" aria-label="'+ScoutWords.text('item'+n)+'"><svg aria-hidden="true" viewBox="0 0 60 60" stroke="#794533" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+icons[n]+'</svg></button>'
  }).join('')+'</div>'
 }
 return {field}
})();
