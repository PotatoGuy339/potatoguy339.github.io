const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
const play=document.querySelector('#play'),mode=document.querySelector('#mode');
let m=4,phase=.55,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,lines=[];
const points=[];
function mesh(){
 points.length=0;
 lines=[];
 for(let i=-75;i<=75;i++){
  const y=i/75,w=Math.sqrt(1-y*y),line=[];
  for(let j=0;j<=210;j++){
   const x=w*(j/105-1),r=Math.hypot(x,y),a=Math.atan2(y,x);
   const z=Math.cos(m*a+.35)*Math.sin(Math.PI*r)**2*r*1.65+.24*Math.cos(3*Math.PI*r);
   points.push([r,a]);
   line.push([600+x*565,450+y*300,z*222]);
  }
  lines.push(line)
 }
}
function draw(){
 c.clearRect(0,0,1200,900);c.lineWidth=1.9;c.strokeStyle='#204cc5';c.fillStyle='#faf9f4';
 const amplitudes=response();
 let index=0;
 const amp=Math.cos(phase);
 for(const l of lines){
  c.beginPath();
  for(const [x,y,z] of l){
    let height=amp*z;
    if(amplitudes){
      for(let k=0;k<amplitudes.length;k++) height+=amplitudes[k]*hit.projections[k][index];
    }
    c.lineTo(x,y-height);
    index++;
  }
  c.stroke();c.lineTo(l[210][0],900);c.lineTo(l[0][0],900);c.fill()
 }
}
function frame(t){
 if(run&&t-last>35){phase+=Math.min(60,t-last)*.00125;last=t;draw()}
 if(run)requestAnimationFrame(frame)
}
function update(){play.textContent=run?'Ⅱ Pause':'▷ Play';if(run)requestAnimationFrame(frame)}
play.onclick=()=>{hit=null;run=!run;update()};
mode.onclick=()=>{hit=null;m=m%6+1;mode.textContent='Mode 0'+m+' ↻';mesh();phase=.35;draw()};
// First radial root for each angular order, plus two higher concentric modes.
// Tabulate the Bessel series once so strikes need only a lookup per radius.
function radial(order, root) {
  const table = Array.from({length: 1025}, (_, i) => {
    const x = root*i/2048;
    let term = 1;
    for (let j=1; j<=order; j++) term *= x/j;
    let sum = term;
    for (let j=1; j<=24; j++) {
      term *= -x*x/(j*(j+order));
      sum += term;
    }
    return sum;
  });
  const peak = Math.max(...table);
  return r => table[Math.round(Math.min(1,r)*1024)]/peak;
}

const roots = [2.40483,3.83171,5.13562,6.38016,7.58834,8.77148,9.93611];
const modes = roots.concat(5.52008,8.65373).map((root,i) => {
  const order = i<roots.length ? i : 0;
  return {order, shape: radial(order,root), ratio: root/roots[0]};
});

let context, output;
function sound(weights) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context) {
    context = new Audio();
    output = context.createDynamicsCompressor();
    output.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  const start = context.currentTime;
  modes.forEach(({ratio}, i) => {
    const level = .12*Math.abs(weights[i]);
    if (level < .001) return;
    const tone = context.createOscillator();
    const envelope = context.createGain();
    const end = start + 1.9/Math.sqrt(ratio);
    tone.frequency.value = 110*ratio;
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(level,start+.005);
    envelope.gain.exponentialRampToValueAtTime(.00001,end);
    tone.connect(envelope).connect(output);
    tone.start(start);
    tone.stop(end);
  });
}

let hit;
function strike(x,y) {
  const radius = Math.min(.94, Math.hypot(x,y));
  const angle = Math.atan2(y,x);
  const weights = modes.map(({shape,ratio}) => shape(radius)/ratio);
  if (run) {
    // Project each mode onto the mesh once per tap. Slow down the motion
    // so the relative frequencies remain visible.
    const projections = modes.map(({order,shape},i) =>
      Float32Array.from(points, ([r,a]) =>
        weights[i]*shape(r)*Math.cos(order*(a-angle))));
    hit = {projections, start: performance.now()};
  }
  sound(weights);
}

function response() {
  if (!hit) return;
  const age = (performance.now()-hit.start)/1000;
  if (age >= 1.9) {
    hit = null;
    return;
  }
  return modes.map(({ratio}) => -110*Math.sin(10*ratio*age)*
    Math.exp(-3*age*Math.sqrt(ratio)));
}

canvas.addEventListener('click', event => {
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX-box.left)*1200/box.width-600)/565;
  const y = ((event.clientY-box.top)*900/box.height-450)/300;
  if (!event.detail) strike(0,0);
  else if (Math.hypot(x,y)<=1) strike(x,y);
});
canvas.addEventListener('keydown', event => {
  if (event.key==='Enter' || event.key===' ') {
    event.preventDefault();
    if (!event.repeat) strike(0,0);
  }
});

mesh();draw();update();

function showResearch() {
  if (!['#faraday','#mseas'].includes(location.hash)) return;
  const panel = document.getElementById(location.hash.slice(1));
  panel.open = true;
  panel.scrollIntoView();
}
window.addEventListener('hashchange', showResearch);
showResearch();

const faradayPanel = document.getElementById('faraday');
function updateRuns() {
  for (const clip of faradayPanel.querySelectorAll('video')) {
    if (!faradayPanel.open) clip.pause();
    else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clip.play().catch(() => {});
    }
  }
}
faradayPanel.addEventListener('toggle', updateRuns);
if (faradayPanel.open) updateRuns();

const inlet = document.querySelector('#inlet');
function showInflow() {
  const n = Number(inlet.value);
  const speed = (n / 10).toFixed(1);
  document.querySelector('#speed-value').value = speed + ' m/s';
  inlet.setAttribute('aria-valuetext', speed + ' metres per second');
  // Each row in slide 17 is a separate run, ordered by inlet speed.
  const top = 46 + (n - 1) * 37.35;
  document.querySelector('#snapshots').setAttribute('viewBox', '176 ' + top + ' 346 36.8');
}
inlet.addEventListener('input', showInflow);
showInflow();
