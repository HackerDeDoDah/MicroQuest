function openProject(i){
 if(i<0||i>=projects.length)return;
 currentProject=i;go("project");
}
function openProjectStage(i){
 if(i<0||i>=3||i>projectCount(projects[currentProject]))return;
 projectStage=i;go("projectLesson");
}
function projectCard(p,i){
 let n=projectCount(p);
 return '<article class="card"><div class="icon">'+["◈","⌘","☀","◉","⌁","⚙"][i]+'</div><div class="meta">'+p.tag.toUpperCase()+' · ESP32</div><h3>'+p.title+'</h3><p>'+p.desc+'</p><span class="pill '+(n===3?"done":"")+'">'+n+' / 3 challenges</span><button class="link" onclick="openProject('+i+')">Open project →</button></article>';
}
function projectWorkshop(){
 return '<div class="intro"><div class="eyebrow">Build studio</div><h1>Project workshop</h1><p>Six hands-on ESP32 builds. Write the challenges yourself, then download the reference programs for your boards.</p></div><section class="panel"><h3>Drone and controller pair</h3><p>Two ESP32 boards exchange joystick commands over local Wi-Fi to run a ground-based drone digital twin. This project does not control flight motors.</p></section><div class="section-head"><h2>Choose a project</h2><span class="pill">18 challenges</span></div><div class="cards">'+projects.map(projectCard).join("")+'</div>';
}
function projectDetail(){
 let p=projects[currentProject],n=projectCount(p);
 let related=p.id==="twin"?'<button class="link" onclick="openProject(1)">Open handheld controller →</button>':
  p.id==="controller"?'<button class="link" onclick="openProject(0)">Open drone twin →</button>':
  p.id==="light"?'<button class="link" onclick="openProject(4)">Open Wi-Fi dashboard →</button>':"";
 let rows=p.stages.map((s,i)=>'<article class="pathrow"><div class="num">'+(i<n?"✓":i+1)+'</div><div class="desc"><h3>'+s.title+'</h3><p>50 XP</p></div><button class="secondary" '+(i<=n?'onclick="openProjectStage('+i+')"':'disabled')+'>'+(i<n?"Review":i===n?"Write code →":"Locked")+'</button></article>').join("");
 return '<button class="link back" onclick="go(\'projects\')">← Project workshop</button><div class="intro"><div class="eyebrow">'+p.tag+' · ESP32 project</div><h1>'+p.title+'</h1><p>'+p.desc+'</p></div><section class="panel"><h3>Build guide</h3><p><b>Equipment</b> · '+p.gear+'</p><p style="margin-top:9px">'+p.setup+'</p><p style="margin-top:9px">Install the matching ESP32 MicroPython firmware, then save the downloaded file as <b>main.py</b> on the board using Thonny. Verify your board’s pinout before wiring.</p>'+related+'</section>'+
 (p.id==="twin"||p.id==="controller"?twinPanel():"")+
 '<div class="section-head"><h2>Code challenges</h2><span class="pill">'+n+' / 3 complete</span></div><div class="pathlist">'+rows+'</div><section class="advanced-banner"><div><div class="eyebrow">Board program</div><h3>'+(n===3?"Reference unlocked":"Complete the challenges")+'</h3><p>Earn the reference main.py after all three challenges.</p></div><button class="secondary" '+(n===3?'onclick="downloadProject()"':'disabled')+'>Download main.py</button></section>';
}
function projectLesson(){
 let p=projects[currentProject],s=p.stages[projectStage],key=p.id+":"+projectStage;
 let draft=typeof saved.drafts[key]==="string"?saved.drafts[key]:"";
 return '<button class="link back" onclick="go(\'project\')">← '+p.title+'</button><div class="intro"><div class="eyebrow">Project challenge '+(projectStage+1)+' / 3</div><h1>'+s.title+'</h1><p>'+p.title+'</p></div>'+tutorialPanel(s,projectTutorialBoards[currentProject][projectStage])+'<div class="workspace"><section class="panel"><span class="pill">Learn</span><h3>How it works</h3><p>'+s.teach+'</p><h3>Your challenge</h3><p>'+s.task+'</p><details><summary>Show an example</summary><pre>'+esc(s.example)+'</pre></details><p class="muted">Start with a blank editor. Your own draft is saved in this browser.</p></section><section>'+editor(draft)+'</section></div>';
}
function downloadProject(){downloadText(projectFirmware[projects[currentProject].id],"main.py")}
const twinSim={x:0,y:0,vx:0,vy:0};
function twinPanel(){
 return '<section class="panel twin-panel"><div class="eyebrow">Interactive bench model</div><h3>Try the controller</h3><p>Move the sliders, enable commands, and interrupt the link to see commands return to neutral.</p><div class="twin-layout"><svg viewBox="0 0 300 190" role="img" aria-label="Top-down simulated drone"><defs><pattern id="gridTwin" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d8d5eb"/></pattern></defs><rect width="300" height="190" rx="12" fill="#f2efff"/><rect width="300" height="190" rx="12" fill="url(#gridTwin)"/><g id="twin-craft" transform="translate(150 95)"><path d="M-29 -25L29 25M29 -25L-29 25" stroke="#493b91" stroke-width="9" stroke-linecap="round"/><g fill="#9d8de9" stroke="#493b91" stroke-width="2"><circle cx="-29" cy="-25" r="13"/><circle cx="29" cy="-25" r="13"/><circle cx="-29" cy="25" r="13"/><circle cx="29" cy="25" r="13"/></g><rect x="-15" y="-19" width="30" height="38" rx="8" fill="#5540c2"/><path d="M-6 -8L0 -15L6 -8" fill="#fff"/></g></svg><div class="twin-controls"><label>X command <input id="sim-x" type="range" min="-100" max="100" value="0"></label><label>Y command <input id="sim-y" type="range" min="-100" max="100" value="0"></label><label><input id="sim-enable" type="checkbox"> Enable commands</label><label><input id="sim-link" type="checkbox" checked> Link connected</label><button class="secondary" id="sim-reset">Center controls</button></div></div><p class="meta" id="sim-status" aria-live="off"></p><p class="muted">This is a simplified 2D model for command and timeout practice. It does not simulate flight dynamics.</p></section>';
}
function bindTwin(){
 if(page!=="project"||!$("twin-craft"))return;
 let last=Date.now();
 function frame(){
  let now=Date.now(),dt=Math.min(.1,(now-last)/1000);last=now;
  let linked=$("sim-link").checked,enabled=$("sim-enable").checked&&linked;
  let x=enabled?Number($("sim-x").value):0,y=enabled?Number($("sim-y").value):0;
  twinSim.vx=twinSim.vx*.85+x*.025;twinSim.vy=twinSim.vy*.85+y*.025;
  twinSim.x=Math.max(-90,Math.min(90,twinSim.x+twinSim.vx*dt*5));
  twinSim.y=Math.max(-48,Math.min(48,twinSim.y+twinSim.vy*dt*5));
  $("twin-craft").setAttribute("transform","translate("+(150+twinSim.x)+" "+(95+twinSim.y)+") rotate("+(x*.12)+")");
  $("sim-status").textContent=(!linked?"LINK LOST · neutral commands":enabled?"ENABLED · X "+x+" · Y "+y:"DISABLED · neutral commands");
 }
 $("sim-reset").onclick=()=>{$("sim-x").value=0;$("sim-y").value=0;$("sim-enable").checked=false;Object.assign(twinSim,{x:0,y:0,vx:0,vy:0})};
 frame();simTimer=setInterval(frame,50);
}
