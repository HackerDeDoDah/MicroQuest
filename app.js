const lessons = [
 {title:"Hello, MicroPython",icon:"⌨",tag:"Basics",desc:"Send your first message from a microcontroller.",teach:"MicroPython is a compact version of Python designed for microcontrollers. The print() function sends text to the console.",example:"print(\"Hello, board!\")",task:"Print the message Hello, board!",code:"# Your first program\nprint(\"Hello, board!\")",check:r=>r.output.includes("Hello, board!")},
 {title:"Variables & values",icon:"x",tag:"Basics",desc:"Store sensor readings and work with numbers.",teach:"A variable gives a name to a value. Use = to assign a number, and print() to inspect it.",example:"temperature = 24\nprint(temperature)",task:"Set temperature to 28 and print it.",code:"temperature = 24\nprint(temperature)",check:r=>r.output.trim()==="28"},
 {title:"Blink your first LED",icon:"✦",tag:"Hardware",desc:"Bring a digital pin to life with machine.Pin.",teach:"The machine module controls hardware. A Pin configured as OUT can switch a digital output on or off with value(1) and value(0).",example:"from machine import Pin\nled = Pin(25, Pin.OUT)\nled.value(1)",task:"Switch pin 25 on, then off.",code:"from machine import Pin\nled = Pin(25, Pin.OUT)\n# Turn the LED on and off\n",check:r=>{let e=r.events.filter(x=>x.pin===25).map(x=>x.value);return e.includes(1)&&e[e.length-1]===0}},
 {title:"Loops & timing",icon:"↻",tag:"Control",desc:"Repeat actions at a steady rhythm.",teach:"A for loop repeats its indented body. range(3) produces three numbers. sleep_ms() pauses hardware for milliseconds. The simulator advances its clock instantly.",example:"from time import sleep_ms\nfor i in range(3):\n    print(i)\n    sleep_ms(200)",task:"Blink pin 25 three times with a 200 ms pause after each switch.",code:"from machine import Pin\nfrom time import sleep_ms\nled = Pin(25, Pin.OUT)\nfor i in range(3):\n    led.value(1)\n    sleep_ms(200)\n    # Add off and pause here\n",check:r=>{let e=r.events.filter(x=>x.pin===25);return e.filter(x=>x.value===1).length>=3&&e.filter(x=>x.value===0&&x.ms>0).length>=3&&e[e.length-1].value===0}},
 {title:"Make decisions",icon:"◇",tag:"Control",desc:"Use conditions to respond to a sensor.",teach:"An if statement runs its indented code when a condition is true. Use else for the other case. Here a simulated reading stands in for a sensor.",example:"reading = 70\nif reading > 60:\n    print(\"High\")\nelse:\n    print(\"Low\")",task:"For reading 70, print High when it is above 60.",code:"reading = 70\nif reading > 60:\n    print(\"Low\")\nelse:\n    print(\"Low\")",check:r=>r.output.trim()==="High"},
 {title:"Read a digital input",icon:"▣",tag:"Hardware",desc:"Learn how a button can control an output.",teach:"A digital input reads either 0 or 1 using value(). This simulator starts input pins at 0. A pull-up keeps a physical button input stable when it is open.",example:"from machine import Pin\nbutton = Pin(14, Pin.IN, Pin.PULL_UP)\nprint(button.value())",task:"Read pin 14 as an input and print its value.",code:"from machine import Pin\n# Create the input and print its value\n",check:r=>r.output.trim()==="0"&&r.events.some(x=>x.pin===14)},
 {title:"Write a function",icon:"ƒ",tag:"Python",desc:"Package reusable behavior into a function.",teach:"Define a function with def. Call it by name to run its body. Parameters let you pass in different values.",example:"def double(n):\n    return n * 2\nprint(double(4))",task:"Define double(n) and print double(4).",code:"def double(n):\n    return n\nprint(double(4))",check:r=>r.output.trim()==="8"},
 {title:"LED signal project",icon:"⚑",tag:"Project",desc:"Combine timing, loops, and digital output.",teach:"Combine the tools you have learned to send a short signal. A long pause between pulses makes the pattern easy to recognize.",example:"led.value(1)\nsleep_ms(100)\nled.value(0)",task:"Send two pulses on pin 25, each at least 100 ms long.",code:"from machine import Pin\nfrom time import sleep_ms\nled = Pin(25, Pin.OUT)\n# Write your signal here\n",check:r=>{let e=r.events.filter(x=>x.pin===25),p=0;for(let i=1;i<e.length;i++)if(e[i-1].value===1&&e[i].value===0&&e[i].ms-e[i-1].ms>=100)p++;return p>=2}}
];
lessons.push(...advancedLessons);
let saved={complete:[],runs:0,lab:""};
try{Object.assign(saved,JSON.parse(localStorage.getItem("microquest")||"{}"))}catch(e){}
if(!Array.isArray(saved.complete))saved.complete=[];
saved.complete=[...new Set(saved.complete.filter(i=>Number.isInteger(i)&&i>=0&&i<lessons.length))];
if(!saved.drafts||typeof saved.drafts!=="object")saved.drafts={};
if(!saved.projectSteps||typeof saved.projectSteps!=="object")saved.projectSteps={};
const oldLab="from machine import Pin\nfrom time import sleep_ms\n\nled = Pin(25, Pin.OUT)\nfor i in range(3):\n    led.value(1)\n    sleep_ms(300)\n    led.value(0)\n    sleep_ms(300)\n";
if(saved.lab===oldLab)saved.lab="";
const persist=()=>{try{localStorage.setItem("microquest",JSON.stringify(saved))}catch(e){}};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const $=id=>document.getElementById(id);
let page="home",current=0,lastResult=null,currentProject=0,projectStage=0,simTimer=null;
const names={home:"Dashboard",path:"Learning path",advanced:"Higher learning",projects:"Project workshop",project:"Project",projectLesson:"Project challenge",lab:"Code lab",rewards:"Rewards",lesson:"Lesson"};
const projectCount=p=>Math.max(0,Math.min(3,Number(saved.projectSteps[p.id])||0));
const xp=()=>saved.complete.length*100+projects.reduce((n,p)=>n+projectCount(p)*50,0);
const next=()=>lessons.findIndex((_,i)=>!saved.complete.includes(i));
const foundationDone=()=>Array.from({length:8},(_,i)=>i).every(i=>saved.complete.includes(i));
const advancedDone=()=>Array.from({length:30},(_,i)=>i+8).every(i=>saved.complete.includes(i));
const canOpen=i=>Number.isInteger(i)&&i>=0&&i<lessons.length&&(i<8||(foundationDone()&&Array.from({length:i-8},(_,j)=>j+8).every(j=>saved.complete.includes(j))));
function update(){
 let level=Math.floor(xp()/200)+1;
 $("level").textContent="Level "+level+" · "+(level===1?"Novice":level<4?"Builder":"Expert");
 $("xpbar").style.width=(xp()%200/2)+"%";$("xplabel").textContent=(xp()%200)+" / 200 XP · "+xp()+" total";
 $("crumb").textContent=names[page];document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===(page==="lesson"?(current<8?"path":"advanced"):page.startsWith("project")?"projects":page)));
}
function art(){
 let pins="";for(let i=0;i<9;i++){let x=29+i*18;pins+='<rect x="'+x+'" y="0" width="9" height="12" rx="2" fill="#e7b975"/><rect x="'+x+'" y="147" width="9" height="12" rx="2" fill="#e7b975"/>'}
 let traces="";for(let i=0;i<5;i++){let y=32+i*23;traces+='<path d="M 8 '+y+' H 39 L 55 '+(y+10)+' H 76 M 119 '+y+' H 144 L 157 '+(y-9)+' H 184" />'}
 return '<svg viewBox="0 0 310 260" role="img" aria-label="Illustration of a microcontroller circuit board"><defs><pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#c6b7ff" opacity=".35"/></pattern><linearGradient id="pcb" x2="1" y2="1"><stop stop-color="#735cec"/><stop offset="1" stop-color="#38218c"/></linearGradient></defs><rect width="310" height="260" fill="url(#dots)"/><circle cx="160" cy="128" r="94" fill="#a78bff" opacity=".13"/><g transform="translate(65 66) rotate(-22 95 76) skewX(12)"><rect x="0" y="8" width="192" height="153" rx="13" fill="#21163e"/><rect width="192" height="153" rx="13" fill="url(#pcb)" stroke="#b9a5ff" stroke-width="2"/><g transform="translate(0 -3)">'+pins+'</g><g stroke="#c6adff" opacity=".65" stroke-width="2" fill="none">'+traces+'</g><rect x="72" y="43" width="58" height="65" rx="5" fill="#251b4d" stroke="#ad98ff" stroke-width="2"/><rect x="79" y="50" width="44" height="51" rx="3" fill="#40316f"/><path d="M90 71h22m-22 7h15m-15 7h20" stroke="#b2a2fa" stroke-width="2"/><rect x="-7" y="52" width="26" height="38" rx="4" fill="#c7c7e4" stroke="#eee9ff"/><circle cx="163" cy="29" r="7" fill="#74efb3"/><circle cx="163" cy="29" r="12" fill="#74efb3" opacity=".2"/><circle cx="15" cy="15" r="4" fill="#2b205b"/><circle cx="177" cy="138" r="4" fill="#2b205b"/></g><g fill="#d8caff"><path d="M47 51l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M267 179l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>'
}
function go(p){if(simTimer!==null){clearInterval(simTimer);simTimer=null}page=p;lastResult=null;render();window.scrollTo(0,0)}
function openLesson(i){if(!canOpen(i)){go(i>=8?"advanced":"path");return}current=i;go("lesson")}
function card(l,i){return '<article class="card"><div class="icon">'+l.icon+'</div><div class="meta">LESSON '+String(i+1).padStart(2,"0")+' · '+l.tag.toUpperCase()+'</div><h3>'+l.title+'</h3><p>'+l.desc+'</p><button class="link" onclick="openLesson('+i+')">'+(saved.complete.includes(i)?"Review lesson":"Open lesson")+' →</button></article>'}
function home(){
 let n=next(),l=lessons[n<0?lessons.length-1:n];
 return '<div class="intro"><div class="eyebrow">Learning dashboard</div><h1>MicroPython learning hub</h1><p>Build real microcontroller skills, one mission at a time.</p></div><section class="hero"><div class="hero-copy"><span class="eyebrow">✦ '+(n<0?"Path complete":"Next mission · "+String(n+1).padStart(2,"0"))+'</span><h2>'+l.title+'</h2><p>'+l.desc+' Practice safely on a virtual board.</p><button class="primary" onclick="openLesson('+(n<0?lessons.length-1:n)+')">'+(n<0?"Review mission":"Start mission")+' <span>→</span></button></div><div class="art">'+art()+'</div></section>'+
 '<div class="stats"><div class="stat"><span class="symbol">⚡</span><div><strong>'+xp()+'</strong><small>XP earned</small></div></div><div class="stat"><span class="symbol">▤</span><div><strong>'+saved.complete.length+' / '+lessons.length+'</strong><small>Lessons complete</small></div></div><div class="stat"><span class="symbol">♜</span><div><strong>'+badges().filter(b=>b.earned).length+'</strong><small>Badges unlocked</small></div></div></div>'+
 tipPanel()+advancedBanner()+'<section class="advanced-banner"><div><div class="eyebrow">6 ESP32 builds</div><h3>Project workshop</h3><p>Explore a drone digital twin, handheld controller and sensor projects.</p></div><button class="secondary" onclick="go(\'projects\')">Open workshop →</button></section><div class="section-head"><h2>Explore lessons</h2><button class="link" onclick="go(\'path\')">Foundation path →</button></div><div class="cards">'+lessons.slice(0,3).map(card).join("")+'</div>';
}
function advancedBanner(){
 return '<section class="advanced-banner"><div><div class="eyebrow">30 more lessons</div><h3>Higher learning · Weather station</h3><p>'+(foundationDone()?"Your advanced course is unlocked.":"Complete the first 8 lessons to unlock the advanced course.")+'</p></div><button class="secondary" onclick="go(\'advanced\')">Explore course →</button></section>';
}
function tipPanel(){
 return '<section class="tip-panel"><div class="tip-heading"><div class="tip-icon" aria-hidden="true">✦</div><div class="tip-copy"><div class="eyebrow">Learning tip</div><p>Grab a note pad and document your learning. Notes will always come in handy</p></div></div></section>';
}
function lessonRow(l,i){
 let done=saved.complete.includes(i),open=canOpen(i);
 return '<article class="pathrow"><div class="num">'+(done?"✓":String(i+1).padStart(2,"0"))+'</div><div class="desc"><h3>'+l.title+'</h3><p>'+l.desc+'</p></div><span class="pill '+(done?"done":"")+'">'+(done?"Complete":open?"100 XP":"Locked")+'</span><button class="secondary" '+(open?'onclick="openLesson('+i+')"':'disabled')+'>'+(done?"Review":open?"Open →":"Locked")+'</button></article>';
}
function path(){return '<div class="intro"><div class="eyebrow">Course map</div><h1>Foundation path</h1><p>Eight missions from your first print to a hardware project. Complete them in any order.</p></div><div class="pathlist">'+lessons.slice(0,8).map(lessonRow).join("")+'</div>'+advancedBanner()}
const chapters=["Data and algorithms","Functions and reliability","Hardware integration","Application design","Weather station project"];
function hardwareGuide(){
 return '<details class="hardware-guide"><summary>Pico and DHT22 setup guide</summary><p>Use a standard Raspberry Pi Pico running MicroPython and a DHT22 (AM2302) sensor. Disconnect power before wiring.</p><ul><li>Sensor VCC → Pico 3V3 (physical pin 36)</li><li>Sensor GND → Pico GND (physical pin 38)</li><li>Sensor DATA → GP15 (physical pin 20)</li><li>For a bare DHT22, add a 4.7–10 kΩ pull-up resistor between DATA and 3V3. Check your module’s pin labels and whether it already has a pull-up.</li></ul><p>Install the matching Pico MicroPython UF2 using BOOTSEL. In Thonny, select the MicroPython Raspberry Pi Pico interpreter and save your program to the board as <b>main.py</b>. Reset the board and view output in the serial shell.</p><p><a href="https://www.raspberrypi.com/documentation/microcontrollers/micropython.html" target="_blank" rel="noopener">Raspberry Pi MicroPython setup</a> · <a href="https://docs.micropython.org/en/latest/esp8266/tutorial/dht.html" target="_blank" rel="noopener">MicroPython DHT reference</a></p></details>';
}
function advanced(){
 let count=saved.complete.filter(i=>i>=8).length;
 let intro='<div class="intro"><div class="eyebrow">Advanced course · '+count+' / 30 complete</div><h1>Higher learning</h1><p>Build a complete weather station, from data handling and reliable sensor reads to a program you can save to a Pico.</p></div>';
 if(!foundationDone())return intro+'<section class="panel"><span class="pill">Locked</span><h3>Finish the foundation first</h3><p>Complete all eight foundation lessons to unlock the 30 advanced missions.</p><button class="primary" style="margin-top:12px" onclick="go(\'path\')">Open foundation path →</button></section>';
 return intro+hardwareGuide()+chapters.map((name,ch)=>'<div class="section-head"><h2>'+String(ch+1).padStart(2,"0")+' · '+name+'</h2></div><div class="pathlist">'+lessons.slice(8+ch*6,14+ch*6).map((l,j)=>lessonRow(l,8+ch*6+j)).join("")+'</div>').join("")+(advancedDone()?referenceButton():"");
}
function badges(){return [{icon:"✦",name:"First steps",desc:"Complete any lesson",earned:saved.complete.length>=1},{icon:"⚡",name:"Pin pilot",desc:"Complete the LED lesson",earned:saved.complete.includes(2)},{icon:"↻",name:"Loop master",desc:"Complete loops & timing",earned:saved.complete.includes(3)},{icon:"♜",name:"Foundation champion",desc:"Complete the eight foundation lessons",earned:foundationDone()},{icon:"◆",name:"Advanced builder",desc:"Complete 15 higher-learning lessons",earned:saved.complete.filter(i=>i>=8).length>=15},{icon:"☀",name:"Weather engineer",desc:"Complete the weather station project",earned:advancedDone()}]}
function rewards(){return '<div class="intro"><div class="eyebrow">Achievements</div><h1>Your rewards</h1><p>Earn 100 XP for each completed mission and collect badges along the way.</p></div><div class="cards">'+badges().map(b=>'<article class="card badge '+(b.earned?"":"locked")+'"><div class="icon">'+b.icon+'</div><h3>'+b.name+'</h3><p>'+b.desc+'</p><span class="pill '+(b.earned?"done":"")+'">'+(b.earned?"Unlocked":"Locked")+'</span></article>').join("")+'</div>'}
function downloadText(text,name){
 let url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 let a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadReference(){downloadText(weatherFirmware,"main.py")}
function referenceButton(){return '<section class="advanced-banner"><div><div class="eyebrow">Project complete</div><h3>Weather station reference</h3><p>Download a complete example to compare with your own program.</p></div><button class="secondary" onclick="downloadReference()">Download main.py</button></section>'}
function editor(code){return '<div class="editor"><div class="editor-head"><span>● &nbsp; main.py</span><span>MicroPython practice</span></div><textarea id="code" spellcheck="false" aria-label="Python code editor">'+esc(code)+'</textarea><div class="editor-actions"><button class="primary" id="run">▶ Run code</button><button class="secondary" id="reset">Clear</button><button class="secondary" id="download">Save .py</button></div></div><div class="console" id="console" aria-live="polite">Console ready. Run your code to see output.</div><div class="board" id="board"><span class="led"></span> Virtual pin output</div><div id="result" aria-live="polite"></div>'}
function lesson(){
 let l=lessons[current],draft=typeof saved.drafts[current]==="string"?saved.drafts[current]:"";
 return '<button class="link back" onclick="go(\''+(current<8?"path":"advanced")+'\')">← '+(current<8?"Foundation path":"Higher learning")+'</button><div class="intro"><div class="eyebrow">Mission '+String(current+1).padStart(2,"0")+' · '+l.tag+'</div><h1>'+l.title+'</h1><p>'+l.desc+'</p></div><div class="workspace"><section class="panel"><span class="pill">Learn</span><h3>How it works</h3><p>'+l.teach+'</p><h3>Your challenge</h3><p>'+l.task+'</p><details><summary>Show an example</summary><pre>'+esc(l.example)+'</pre></details><p class="muted">Write your own code, then run it to check the mission. Your draft is saved in this browser. Each lesson awards 100 XP once.</p>'+(current>=20?hardwareGuide():"")+'</section><section>'+editor(draft)+'</section></div>';
}
function lab(){return '<div class="intro"><div class="eyebrow">Playground</div><h1>Code lab</h1><p>Experiment with Python, simulated pins, and timing. The virtual board shows the final pin state.</p></div><div class="workspace"><section class="panel"><span class="pill">Quick reference</span><h3>Virtual hardware</h3><p>Import Pin from machine and use value(1) or value(0) to change an output.</p><pre>from machine import Pin\nfrom time import sleep_ms\nled = Pin(25, Pin.OUT)\nled.value(1)\nsleep_ms(500)</pre><h3>Simulator limits</h3><p>Runs a Python subset with simulated machine.Pin and time. Timing is virtual. Use a real MicroPython board for physical hardware.</p></section><section>'+editor(saved.lab)+'</section></div>'}
function bind(){
 if(!$("code"))return;
 let box=$("code"),lessonPage=page==="lesson",lessonIndex=current;
 let projectPage=page==="projectLesson",projectIndex=currentProject,stageIndex=projectStage;
 box.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();box.setRangeText("    ",box.selectionStart,box.selectionEnd,"end");box.dispatchEvent(new Event("input"))}});
 box.addEventListener("input",()=>{if(page==="lab")saved.lab=box.value;else if(lessonPage)saved.drafts[lessonIndex]=box.value;else if(projectPage)saved.drafts[projects[projectIndex].id+":"+stageIndex]=box.value;persist()});
 $("reset").onclick=()=>{if(box.value&&!confirm("Clear your current code draft?"))return;box.value="";box.dispatchEvent(new Event("input"));$("console").textContent="Editor cleared.";$("result").innerHTML=""};
 $("download").onclick=()=>downloadText(box.value,"main.py");
 $("run").onclick=async()=>{
  $("run").disabled=true;$("console").textContent="Running…";$("result").innerHTML="";
  try{
   let r=runPractice(box.value);saved.runs++;persist();
   $("console").textContent=(r.output||"")+(r.error?"\n"+r.error:(!r.output?"Program finished successfully.":""));$("console").classList.toggle("error",!!r.error);
   let ev=r.events||[],pins={};ev.forEach(e=>pins[e.pin]=e.value);
   $("board").innerHTML=Object.keys(pins).length?Object.keys(pins).map(p=>'<span class="led '+(pins[p]?"on":"")+'"></span><span>Pin '+esc(p)+' · '+(pins[p]?"HIGH":"LOW")+'</span>').join(""):'<span class="led"></span> No pin activity';
   if(page==="projectLesson"&&!r.error){
    let p=projects[currentProject],s=p.stages[projectStage];
    if(s.check(r,box.value)){
     let fresh=projectStage>=projectCount(p);
     if(fresh){saved.projectSteps[p.id]=projectStage+1;persist();update()}
     $("result").innerHTML='<div class="notice">✓ Challenge complete! '+(fresh?"+50 XP earned.":"Already completed.")+'</div><button class="primary" style="margin-top:12px" onclick="'+(projectStage<2?'openProjectStage('+(projectStage+1)+')':"go('project')")+'">'+(projectStage<2?"Next challenge →":"Return to project →")+'</button>';
    }else $("result").innerHTML='<div class="notice">Check the challenge and try again.</div>';
   }
   if(page==="lesson"&&!r.error){
    if(lessons[current].check(r,box.value)){
     let fresh=!saved.complete.includes(current);if(fresh){saved.complete.push(current);persist();update()}
     let following=next();
     $("result").innerHTML='<div class="notice">✓ Mission complete! '+(fresh?"+100 XP earned.":"Already completed.")+'</div><button class="primary" style="margin-top:12px" onclick="'+(following>=0?'openLesson('+following+')':"go('rewards')")+'">'+(following>=0?"Next lesson →":"View rewards →")+'</button>'+(advancedDone()?'<div style="margin-top:12px">'+referenceButton()+'</div>':"");
    }else $("result").innerHTML='<div class="notice">Code ran. Check the challenge and try again.</div>';
   }
  }catch(e){$("console").textContent="Could not run this program: "+e.message}
  finally{if($("run"))$("run").disabled=false}
 };
}
function render(){update();$("content").innerHTML=({home,path,advanced,lab,rewards,lesson,projects:projectWorkshop,project:projectDetail,projectLesson}[page])();bind();bindTwin()}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.page));render();
