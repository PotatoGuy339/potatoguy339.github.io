const canvas=document.querySelector('canvas'), c=canvas.getContext('2d');
const play=document.querySelector('#play'),mode=document.querySelector('#mode');
let m=4,phase=.55,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,lines=[];
function mesh(){
 lines=[];
 for(let i=-75;i<=75;i++){
  const y=i/75,w=Math.sqrt(1-y*y),line=[];
  for(let j=0;j<=210;j++){
   const x=w*(j/105-1),r=Math.hypot(x,y),a=Math.atan2(y,x);
   const z=Math.cos(m*a+.35)*Math.sin(Math.PI*r)**2*r*1.65+.24*Math.cos(3*Math.PI*r);
   line.push([600+x*565,450+y*300,z*222]);
  }
  lines.push(line)
 }
}
function draw(){
 c.clearRect(0,0,1200,900);c.lineWidth=1.9;c.strokeStyle='#204cc5';c.fillStyle='#faf9f4';
 const amp=Math.cos(phase);
 for(const l of lines){
  c.beginPath();
  for(const [x,y,z] of l)c.lineTo(x,y-amp*z);
  c.stroke();c.lineTo(l[210][0],900);c.lineTo(l[0][0],900);c.fill()
 }
}
function frame(t){
 if(run&&t-last>35){phase+=Math.min(60,t-last)*.00125;last=t;draw()}
 if(run)requestAnimationFrame(frame)
}
function update(){play.textContent=run?'Ⅱ Pause':'▷ Play';if(run)requestAnimationFrame(frame)}
play.onclick=()=>{run=!run;update()};
mode.onclick=()=>{m=m%6+1;mode.textContent='Mode 0'+m+' ↻';mesh();phase=.35;draw()};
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
