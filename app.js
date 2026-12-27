'use strict';
const $ = selector => document.querySelector(selector);
const icons = {
  qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3m-7 4h3m4 0h-.1',
  json:'M9 3H8q-3 0-3 3v3q0 3-3 3 3 0 3 3v3q0 3 3 3h1M15 3h1q3 0 3 3v3q0 3 3 3-3 0-3 3v3q0 3-3 3h-1',
  base64:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  url:'m10 13 4-4M8 10l-3 3a4.25 4.25 0 0 0 6 6l3-3m2-2 3-3a4.25 4.25 0 0 0-6-6l-3 3',
  uuid:'M10 3 6 21M18 3l-4 18M4 8h17M3 16h17',
  text:'M3 7V4h13v3m-6.5-3v16M6 20h7m1-7v-2h8v2m-4-2v9',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  shield:'M12 2c3 2 6 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3Zm-4 10 3 3 5-6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  file:'M14 3H5v18h14V8zM14 3v6h5M8 13h8m-8 4h5'
};
const icon = (key,size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
const tools = [
  ['qr','QR Code','QR Code Generator','#4b50df','#edeeff'],
  ['json','JSON','JSON Formatter','#a044ce','#f5e9ff'],
  ['base64','Base64','Base64 Encoder & Decoder','#087f64','#d9f8ef'],
  ['url','URL','URL Encoder & Decoder','#c7660e','#fff0db'],
  ['uuid','UUID','UUID Generator','#1377c8','#e0f1ff'],
  ['text','Text Counter','Text Counter','#d03876','#ffe5f0']
];
const link = ([id,name,title,color,tint],full=false) =>
  `<a href="#${id}" style="--color:${color};--tint:${tint}"><span class="icon">${icon(id,20)}</span>${full?title:name}</a>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon,17));
$('#tools').innerHTML=tools.map(tool=>link(tool)).join('');
const theme = $('#theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark',dark);
  theme.innerHTML=icon(dark?'sun':'moon',20);
  theme.setAttribute('aria-pressed',dark);
}
try {setTheme(localStorage.getItem('theme')==='dark')} catch {setTheme(false)}
theme.onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  setTheme(dark);
  try {localStorage.setItem('theme',dark?'dark':'light')} catch {}
};
const dialog=$('dialog'), query=$('#query');
query.oninput=()=>{
  const list=tools.filter(t=>t[2].toLowerCase().includes(query.value.trim().toLowerCase()));
  $('#results').innerHTML=list.map(t=>link(t,true)).join('')||'<p>No matching tools</p>';
};
$('#find').onclick=()=>{
  query.value='';
  query.oninput();
  dialog.showModal();
  query.focus();
};
$('#close').onclick=()=>dialog.close();
$('#results').onclick=e=>{if(e.target.closest('a'))dialog.close()};
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(dialog.open)dialog.close();else $('#find').click();
  }
  if(e.target===query&&['Enter','ArrowDown'].includes(e.key)){
    e.preventDefault();
    const first=$('#results a');
    if(e.key==='Enter')first?.click();else first?.focus();
  }
});
let timer;
function toast(message){
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(()=>$('#toast').textContent='',2400);
}
const workspace=$('#workspace');
const views=new Map();
const encoder=new TextEncoder();
qrcode.stringToBytes=value=>Array.from(encoder.encode(value));
function colorField(id,label,value){
  return `<div><label for="${id}">${label}</label><div class="color">
    <input type="color" aria-label="Pick ${label.toLowerCase()} color" id="${id}Picker" value="${value}">
    <input type="text" maxlength="7" id="${id}" spellcheck="false" value="${value}"></div></div>`;
}
function luminance(hex){
  const channels=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255)
    .map(n=>n<.04045?n/12.92:((n+.055)/1.055)**2.4);
  return channels[0]*.2126+channels[1]*.7152+channels[2]*.0722;
}
function save(blob,ext){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='devkit-qr.'+ext;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function renderQR(view){
  view.innerHTML=`<div class="fields">
    <div><label class="label" for="content">Text or URL <small id="count"></small></label>
    <textarea id="content" spellcheck="false" maxlength="1000" placeholder="Enter a link or some text">https://github.com</textarea></div>
    <div class="row">${colorField('fg','Foreground','#16182B')}${colorField('bg','Background','#FFFFFF')}</div>
    <fieldset><legend>Image size</legend><div class="row sizes">${[256,512,1024,2048].map(n=>
    `<label><input type="radio" name="size" value="${n}" ${n===1024?'checked':''}><span>${n} px</span></label>`).join('')}</div></fieldset>
  </div>
  <div class="fields output">
    <div class="preview"><img id="qrimg" alt="QR code preview"><div role="status" class="error" hidden></div></div>
    <div class="row export"><button class="primary" id="png">${icon('download')}Download PNG</button>
    <button id="svg" aria-label="Download SVG">${icon('file')}SVG</button></div>
  </div>`;
  const img=$('#qrimg'), error=$('.error'), png=$('#png'), svg=$('#svg');
  let source='', code, last;
  function update(){
    const data=$('#content').value, fg=$('#fg').value, bg=$('#bg').value;
    const size=Number($('input[name=size]:checked').value);
    $('#count').textContent=data.length+' / 1000';
    let reason='';
    if(!data)reason='Enter text or a URL to generate a code.';
    else if(![fg,bg].every(s=>/^#[0-9a-f]{6}$/i.test(s)))reason='Use six-digit hex colors, such as #102030.';
    else if((luminance(bg)+.05)/(luminance(fg)+.05)<4.5)reason='Choose a darker foreground or a lighter background for scanning.';
    else if(encoder.encode(data).length>2000)reason='Shorten your text to 2,000 UTF-8 bytes or fewer.';
    if(!reason){
      try{
        if(last!==data){
          const next=qrcode(0,'M');
          next.addData(data,'Byte');
          next.make();
          code=next;
          last=data;
        }
        const n=code.getModuleCount(), unit=Math.floor(size/(n+8)), offset=Math.floor((size-unit*n)/2);
        let path='';
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){
          if(code.isDark(y,x))path+=`M${offset+x*unit} ${offset+y*unit}h${unit}v${unit}h-${unit}Z`;
        }
        source=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${bg}"/><path fill="${fg}" d="${path}"/></svg>`;
        img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
      }catch{reason='Could not encode this input. Try a shorter message.'}
    }
    error.textContent=reason;
    error.hidden=!reason;
    img.hidden=png.disabled=svg.disabled=!!reason;
  }
  for(const id of ['fg','bg']){
    const field=$('#'+id), picker=$('#'+id+'Picker');
    picker.oninput=()=>field.value=picker.value.toUpperCase();
    field.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(field.value))picker.value=field.value};
  }
  view.oninput=update;
  svg.onclick=()=>save(new Blob([source],{type:'image/svg+xml'}),'svg');
  png.onclick=async()=>{
    const snapshot=new Image();
    snapshot.src=img.src;
    try{
      await snapshot.decode();
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=snapshot.naturalWidth;
      canvas.getContext('2d').drawImage(snapshot,0,0);
      canvas.toBlob(blob=>blob?save(blob,'png'):toast('Export failed. Try SVG.'));
    }catch{toast('Export failed. Try SVG.')}
  };
  update();
}

function copyResult(){
  const output=$('#output');
  navigator.clipboard?.writeText(output.value).then(()=>toast('Copied to clipboard')).catch(()=>selectOutput());
  if(!navigator.clipboard)selectOutput();
  function selectOutput(){
    output.select();
    toast('Press Ctrl+C to copy the selected text.');
  }
}
function resultBox(){
  return `<div class="edit"><div class="label"><label for="output">Output</label>
    <button id="copy" disabled>${icon('copy',14)}Copy</button></div>
    <textarea id="output" readonly spellcheck="false" placeholder="Results appear here"></textarea>
    <div class="error" role="status"></div></div>`;
}
function renderTransform(view,id){
  const json=id==='json';
  view.innerHTML=`<div class="edit"><div class="label"><label for="input">Input</label><button id="example">Load example</button></div>
    <textarea id="input" spellcheck="false" placeholder="${json?'Paste your JSON':'Enter text to encode or decode'}"></textarea>
    <div class="row"><button class="primary" id="forward">${json?'Format':'Encode'}</button>
    <button id="reverse">${json?'Minify':'Decode'}</button></div></div>${resultBox()}`;
  const input=$('#input'), output=$('#output'), copy=$('#copy'),error=$('.error');
  const clear=()=>{
    output.value=error.textContent='';
    copy.disabled=true;
  };
  function run(reverse){
    clear();
    const value=input.value;
    if(!value){error.textContent='Enter some input first.';return}
    try{
      if(json)output.value=JSON.stringify(JSON.parse(value),null,reverse?0:2);
      if(id==='url')output.value=reverse?decodeURIComponent(value):encodeURIComponent(value);
      if(id==='base64'){
        if(reverse){
          const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
          output.value=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
        }else{
          let binary='';
          for(const byte of encoder.encode(value))binary+=String.fromCharCode(byte);
          output.value=btoa(binary);
        }
      }
      copy.disabled=!output.value;
    }catch(e){
      error.textContent=json?'Invalid JSON. '+e.message:id==='url'?'Invalid URL encoding. Check the percent escapes.':'Expected Base64 containing UTF-8 text.';
    }
  }
  input.oninput=clear;
  $('#example').onclick=()=>{
    input.value=json?'{"project":"Devkit","tools":6,"offline":true}':id==='url'?'coffee & tea + sugar':'Hello, world! 🌎';
    run(false);
  };
  $('#forward').onclick=()=>run(false);
  $('#reverse').onclick=()=>run(true);
  copy.onclick=copyResult;
}
function renderUUID(view){
  view.innerHTML=`<div class="edit"><label for="amount">Number of UUIDs (1–100)</label>
    <input id="amount" type="number" value="1" min="1" max="100" required>
    <button class="primary" id="generate">Generate UUIDs</button>
    <small>Random version 4 identifiers, one per line.</small></div>${resultBox()}`;
  const amount=$('#amount'), output=$('#output'), copy=$('#copy'), error=$('.error');
  const generate=()=>{
    if(!amount.checkValidity()){error.textContent='Enter a whole number between 1 and 100.';return}
    error.textContent='';
    output.value=Array.from({length:amount.valueAsNumber},()=>crypto.randomUUID()).join('\n');
    copy.disabled=false;
  };
  amount.oninput=()=>{output.value=error.textContent='';copy.disabled=true};
  $('#generate').onclick=generate;
  copy.onclick=copyResult;
  generate();
}
function renderText(view){
  view.innerHTML=`<div class="edit"><label for="input">Your text</label>
    <textarea id="input" placeholder="Type or paste text to start counting…"></textarea></div>
    <div class="stats" aria-live="polite"></div>`;
  const input=$('#input');
  input.oninput=()=>{
    const text=input.value;
    const metrics={
      'Characters':Array.from(text).length,
      'Words':text.match(/\S+/gu)?.length||0,
      'Lines':text?text.split('\n').length:0,
      'UTF-8 bytes':encoder.encode(text).length,
      'Without spaces':Array.from(text.replace(/\s/gu,'')).length,
      'Paragraphs':text.trim()?text.trim().split(/\n\s*\n/).length:0
    };
    $('.stats').innerHTML=Object.entries(metrics).map(([label,n])=>`<div><strong>${n.toLocaleString('en')}</strong>${label}</div>`).join('');
  };
  input.oninput();
}
function render(reset=false){
  const [id,,title]=tools.find(t=>t[0]===location.hash.slice(1))||tools[0];
  document.title=title+' · Devkit';
  $('#title').textContent=title;
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  if(reset)views.delete(id);
  if(views.has(id)){workspace.replaceChildren(views.get(id));return}
  const view=document.createElement('div');
  view.className='split';
  workspace.replaceChildren(view);
  if(id==='qr')renderQR(view);
  else if(id==='uuid')renderUUID(view);
  else if(id==='text')renderText(view);
  else renderTransform(view,id);
  views.set(id,view);
}
$('#reset').onclick=()=>render(true);
window.addEventListener('hashchange',()=>render());
render();
