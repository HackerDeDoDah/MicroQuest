// Narrated diagrams use the device's speech engine. No audio is uploaded.
const tutorialIcons={
 console:'<rect x="8" y="12" width="48" height="38" rx="6"/><path d="m17 24 8 7-8 7m13 0h14"/>',
 store:'<rect x="10" y="15" width="44" height="34" rx="6"/><path d="M18 25h28M18 35h18"/>',
 pin:'<rect x="17" y="15" width="30" height="34" rx="4"/><path d="M23 8v7m9-7v7m9-7v7M23 49v7m9-7v7m9-7v7M10 23h7m-7 9h7m-7 9h7m30-18h7m-7 9h7m-7 9h7"/>',
 clock:'<circle cx="32" cy="32" r="22"/><path d="M32 18v15l10 6"/>',
 branch:'<path d="M32 8 49 25 32 42 15 25Z M32 42v10m-17-27H7v27m42-27h8v27"/>',
 function:'<path d="M43 11c-12-4-14 5-17 17l-5 19c-2 8-5 9-11 6m8-30h26m-5 16 12 13m0-13L39 52"/>',
 formula:'<path d="M12 21h17m-9-9v18m15 12h17m-17 8h17m-38 0 13-17m10-16 12 12m0-12L37 29"/>',
 list:'<rect x="10" y="10" width="44" height="44" rx="5"/><path d="M18 22h5m7 0h16M18 32h5m7 0h16M18 42h5m7 0h16"/>',
 table:'<rect x="9" y="13" width="46" height="39" rx="5"/><path d="M9 25h46M9 38h46M27 13v39"/>',
 sensor:'<rect x="15" y="10" width="34" height="39" rx="6"/><path d="M22 19h20m-20 8h20m-20 8h20M23 49v8m9-8v8m9-8v8"/>'
};
const tutorialDetails={
 console:['<path d="M12 20h32m-32 9h24m-24 9h18"/>','<path d="M12 15h38v32H12z m6 10 6 5-6 5m12 0h12"/>','<path d="M12 19h40v29H12z M19 29h26m-26 9h18"/>'],
 store:['<rect x="16" y="17" width="32" height="30" rx="5"/><path d="M23 32h18"/>','<path d="M12 22h18v22H12z M36 22h16v22H36z M30 33h6"/>','<path d="M10 20h44v27H10z M18 28h28m-28 10h16"/>'],
 pin:['<rect x="15" y="14" width="34" height="36" rx="5"/><path d="M21 8v6m11-6v6m11-6v6m-22 36v6m11-6v6m11-6v6"/>','<path d="M8 40h14V19h18v21h16"/>','<circle cx="32" cy="30" r="15"/><path d="M24 30h16m-8-8v16"/>'],
 clock:['<circle cx="32" cy="32" r="22"/><path d="M32 17v16h13"/>','<path d="M9 34h9l6-15 10 27 8-18h13"/>','<path d="M12 32a20 20 0 1 1 6 14m-6-14v13h13"/>'],
 branch:['<rect x="15" y="17" width="34" height="30" rx="5"/><path d="M23 32h18"/>','<path d="m32 8 17 19-17 19-17-19Z M32 46v9"/>','<path d="M32 12v17L13 46m19-17 19 17M8 40v10h10m28 0h10V40"/>'],
 function:['<path d="M9 32h20m-8-8 8 8-8 8"/><circle cx="43" cy="32" r="12"/>','<path d="M43 11c-12-4-14 5-17 17l-5 19c-2 8-5 9-11 6m8-30h26"/>','<path d="M8 32h32m-8-8 8 8-8 8"/><rect x="42" y="20" width="13" height="24" rx="3"/>'],
 formula:['<circle cx="21" cy="23" r="9"/><circle cx="42" cy="42" r="9"/>','<path d="M12 20h17m-9-9v18m15 8h17m-17 9h17"/>','<path d="M12 25h40m-40 13h40"/>'],
 list:['<path d="M14 15h36v35H14z M21 24h22m-22 9h22m-22 9h22"/>','<rect x="11" y="26" width="42" height="12" rx="3"/><path d="M18 32h28"/>','<path d="M12 45h40M18 38V25m12 13V16m12 22V9"/>'],
 table:['<rect x="10" y="15" width="44" height="35" rx="4"/><path d="M10 27h44m-44 12h44m-28-24v35"/>','<path d="M12 20h40v28H12z M12 31h40m-25-11v28"/>','<rect x="11" y="13" width="42" height="38" rx="5"/><path d="M19 24h26m-26 9h26m-26 9h17"/>'],
 sensor:['<rect x="15" y="10" width="34" height="39" rx="6"/><path d="M22 19h20m-20 8h20m-20 8h20M23 49v8m9-8v8m9-8v8"/>','<path d="M12 34h9l6-14 10 25 6-13h9"/>','<path d="M13 47h39M19 42V28m13 14V17m13 25V9"/>']
};
function tutorialPanel(lesson,board){
 if(!board)return "";
 return '<section class="tutorial" aria-label="Narrated visual lesson"><div class="tutorial-heading"><div><div class="eyebrow">Watch &amp; listen</div><h2>Visual lesson</h2></div><span class="tutorial-duration">3 scenes · narrated</span></div>'+
 '<div id="tutorial-stage" class="tutorial-stage"></div>'+
 '<div class="tutorial-controls"><button class="primary" id="tutorial-toggle" onclick="toggleTutorial()">▶ Play lesson</button>'+
 '<button class="secondary" id="tutorial-prev" onclick="seekTutorial(-1)" aria-label="Previous scene">←</button>'+
 '<button class="secondary" id="tutorial-next" onclick="seekTutorial(1)" aria-label="Next scene">→</button>'+
 '<button class="secondary" id="tutorial-sound" onclick="toggleTutorialSound()" aria-pressed="true">Sound on</button>'+
 '<label class="tutorial-rate">Speed <select id="tutorial-speed" onchange="changeTutorialSpeed()"><option value="0.8">0.8×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></label></div>'+
 '<div class="tutorial-progress"><div id="tutorial-progress"></div></div><div class="tutorial-meta" id="tutorial-status"></div>'+
 '<p class="tutorial-caption" id="tutorial-caption" aria-live="polite"></p></section>';
}
function tutorialNarration(lesson,board){
 return [
  lesson.teach,
  "Follow the diagram. Start with "+board[1]+". Next, "+board[2]+". The result is "+board[3]+".",
  "Now try the challenge yourself. "+lesson.task+" Write your own code in the blank editor, then run it to check your work."
 ];
}
function tutorialDiagram(board,scene){
 let details=tutorialDetails[board[0]]||tutorialDetails.store;
 return '<div class="tutorial-flow">'+board.slice(1).map((label,i)=>
  '<div class="tutorial-node '+(i===scene?"current":i<scene?"visited":"")+'"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+details[i]+'</svg><small>0'+(i+1)+'</small><strong>'+esc(label)+'</strong></div>'
 ).join('<span class="tutorial-arrow" aria-hidden="true">→</span>')+'</div>';
}
let tutorialState=null, tutorialTimer=null, tutorialUtterance=null, tutorialGeneration=0;
function stopTutorial(){
 tutorialGeneration++;
 if(tutorialTimer!==null){clearInterval(tutorialTimer);tutorialTimer=null}
 if(tutorialUtterance&&typeof speechSynthesis!=="undefined")speechSynthesis.cancel();
 tutorialUtterance=null;tutorialState=null;
}
function bindTutorial(){
 if(!$("tutorial-stage"))return;
 let lesson,board;
 if(page==="lesson"){lesson=lessons[current];board=tutorialBoards[lesson.title]}
 else if(page==="projectLesson"){lesson=projects[currentProject].stages[projectStage];board=projectTutorialBoards[currentProject][projectStage]}
 if(!lesson||!board)return;
 tutorialState={board,lines:tutorialNarration(lesson,board),scene:0,playing:false,paused:false,complete:false,sound:true,elapsed:0};
 paintTutorial();
}
function paintTutorial(){
 let t=tutorialState;if(!t||!$("tutorial-stage"))return;
 $("tutorial-stage").innerHTML=tutorialDiagram(t.board,t.scene);
 $("tutorial-caption").textContent=t.lines[t.scene];
 $("tutorial-status").textContent="Scene "+(t.scene+1)+" of 3 · "+(t.scene===0?"Concept":t.scene===1?"Diagram":"Practice");
 $("tutorial-toggle").textContent=t.playing?"Ⅱ Pause":t.paused?"▶ Resume":t.complete?"▶ Replay lesson":"▶ Play lesson";
 $("tutorial-prev").disabled=t.scene===0;$("tutorial-next").disabled=t.scene===2;
 $("tutorial-sound").textContent=t.sound?"Sound on":"Sound off";
 $("tutorial-sound").setAttribute?.("aria-pressed",String(t.sound));
 paintTutorialProgress(0);
}
function paintTutorialProgress(fraction){
 if(tutorialState&&$("tutorial-progress"))$("tutorial-progress").style.width=((tutorialState.scene+fraction)/3*100)+"%";
}
function silenceTutorial(){
 tutorialGeneration++;
 if(tutorialTimer!==null){clearInterval(tutorialTimer);tutorialTimer=null}
 if(tutorialUtterance&&typeof speechSynthesis!=="undefined")speechSynthesis.cancel();
 tutorialUtterance=null;
}
function playTutorialScene(){
 let t=tutorialState;if(!t)return;
 silenceTutorial();let generation=tutorialGeneration;
 t.playing=true;t.paused=false;t.complete=false;t.elapsed=0;paintTutorial();
 let rate=Number($("tutorial-speed").value)||1;
 let duration=Math.max(5000,t.lines[t.scene].split(/\s+/).length*410/rate);
 let finish=()=>{
  if(!tutorialState||generation!==tutorialGeneration)return;
  silenceTutorial();
  if(t.scene<2){t.scene++;playTutorialScene()}
  else{t.playing=false;t.complete=true;paintTutorial();paintTutorialProgress(1)}
 };
 let speaking=false;
 if(t.sound&&typeof speechSynthesis!=="undefined"&&typeof SpeechSynthesisUtterance!=="undefined"){
  try{
   let u=new SpeechSynthesisUtterance(t.lines[t.scene]);u.lang="en-US";u.rate=rate;
   let voices=speechSynthesis.getVoices();
   let voice=voices.find(v=>v.localService&&/^en[-_]/i.test(v.lang))||voices.find(v=>/^en[-_]/i.test(v.lang));
   if(voice)u.voice=voice;
   u.onend=finish;
   u.onerror=()=>{if(generation===tutorialGeneration){tutorialUtterance=null;speaking=false}};
   tutorialUtterance=u;speaking=true;speechSynthesis.speak(u);
  }catch(e){tutorialUtterance=null}
 }
 t.tick=()=>{
  if(generation!==tutorialGeneration)return;
  t.elapsed+=100;
  paintTutorialProgress(Math.min(.98,t.elapsed/duration));
  // A stalled speech engine must never trap the player.
  if(t.elapsed>=(speaking?duration*3+10000:duration))finish();
 };
 tutorialTimer=setInterval(t.tick,100);
}
function toggleTutorial(){
 let t=tutorialState;if(!t)return;
 if(t.playing){
  if(tutorialTimer!==null){clearInterval(tutorialTimer);tutorialTimer=null}
  if(tutorialUtterance&&typeof speechSynthesis!=="undefined")speechSynthesis.pause();
  t.playing=false;t.paused=true;paintTutorial();
  paintTutorialProgress(Math.min(.98,t.elapsed/Math.max(5000,t.lines[t.scene].split(/\s+/).length*410/(Number($("tutorial-speed").value)||1))));
 }
 else if(t.paused){
  t.playing=true;t.paused=false;
  if(tutorialUtterance&&typeof speechSynthesis!=="undefined")speechSynthesis.resume();
  paintTutorial();tutorialTimer=setInterval(t.tick,100);
 }
 else if(t.complete){t.scene=0;playTutorialScene()}
 else playTutorialScene();
}
function seekTutorial(delta){
 let t=tutorialState;if(!t)return;
 let wasPlaying=t.playing;silenceTutorial();t.scene=Math.max(0,Math.min(2,t.scene+delta));t.playing=false;t.paused=false;t.complete=false;
 if(wasPlaying)playTutorialScene();else paintTutorial();
}
function toggleTutorialSound(){
 let t=tutorialState;if(!t)return;
 let wasPlaying=t.playing;silenceTutorial();t.sound=!t.sound;t.playing=false;t.paused=false;t.complete=false;
 if(wasPlaying)playTutorialScene();else paintTutorial();
}
function changeTutorialSpeed(){if(tutorialState?.playing)playTutorialScene()}
