// Teaching interpreter. This deliberately implements a small Python subset.
function runPractice(source, options={}) {
  const events=[], reads=[], output=[];
  let ms=0, steps=0, size=0;
  const period=1<<30, wrap=n=>((n%period)+period)%period;
  class SimStop extends Error {}
  class PyError extends Error {constructor(kind,msg){super(msg);this.kind=kind}}
  const fail=(kind,msg)=>{throw new PyError(kind,msg)};
  function tick(){if(++steps>100000)fail("RuntimeError","Execution limit reached. Check your loops.")}
  class Pin {
    constructor(n,mode=0,pull=null,value=0){this.n=n;this.v=Number(!!value);this.record()}
    record(){if(events.length<300)events.push({pin:this.n,value:this.v,ms})}
    value(v){if(v===undefined)return this.v;this.v=Number(!!v);this.record()}
    on(){this.value(1)} off(){this.value(0)}
  }
  Pin.IN=0;Pin.OUT=1;Pin.PULL_UP=2;
  const samples=options.samples||[
    {temperature:21.5,humidity:48},{temperature:22,humidity:51},
    {temperature:22.5,humidity:53},{temperature:22.2,humidity:52}
  ];
  class DHT22 {
    constructor(pin){if(!(pin instanceof Pin))fail("TypeError","DHT22 needs a Pin");this.pin=pin;this.last=null;this.sample=null}
    measure(){
      if(reads.length>=(options.maxReads||4))throw new SimStop();
      if(this.last!==null&&ms-this.last<2000)fail("OSError","Wait at least 2 seconds between DHT22 readings");
      this.last=ms;
      let sample=samples[reads.length%samples.length];
      reads.push({pin:this.pin.n,ms,ok:!sample.error});
      if(sample.error)fail("OSError","Simulated sensor failure");
      this.sample=sample;
    }
    temperature(){if(!this.sample)fail("OSError","Call measure() first");return this.sample.temperature}
    humidity(){if(!this.sample)fail("OSError","Call measure() first");return this.sample.humidity}
  }
  const sleep_ms=n=>{ms+=Math.max(0,Math.floor(n));if(ms>120000)fail("RuntimeError","Simulation time limit reached")};
  const time={sleep_ms,sleep:n=>sleep_ms(n*1000),ticks_ms:()=>wrap(ms),
    ticks_diff:(a,b)=>wrap(a-b+period/2)-period/2,ticks_add:(a,b)=>wrap(a+b)};
  const modules={machine:{Pin},time,dht:{DHT22},math:{sqrt:Math.sqrt,floor:Math.floor,ceil:Math.ceil,pi:Math.PI}};
  const show=v=>v===true?"True":v===false?"False":v===null?"None":Array.isArray(v)?"["+v.map(show).join(", ")+"]":typeof v==="object"?"{"+Object.entries(v).map(([k,x])=>"'"+k+"': "+show(x)).join(", ")+"}":String(v);
  const root={Pin,print:(...a)=>{let s=a.map(show).join(" ")+"\n";if(size<12000){output.push(s.slice(0,12000-size));size+=s.length}},
    range:(a,b,s=1)=>{if(b===undefined){b=a;a=0}if(!s)fail("ValueError","range step cannot be zero");let r=[];for(let i=a;s>0?i<b:i>b;i+=s){tick();r.push(i)}return r},
    int:n=>Math.trunc(Number(n)),float:Number,str:show,len:x=>x.length===undefined?Object.keys(x).length:x.length,
    abs:Math.abs,min:(...a)=>Math.min(...(Array.isArray(a[0])?a[0]:a)),
    max:(...a)=>Math.max(...(Array.isArray(a[0])?a[0]:a)),sum:a=>a.reduce((x,y)=>x+y,0),
    round:(n,d=0)=>Number(n.toFixed(d)),list:a=>Array.from(a||[]),
    OSError:m=>new PyError("OSError",m||""),ValueError:m=>new PyError("ValueError",m||""),
    Exception:m=>new PyError("Exception",m||"")};
  function uncomment(s){let q="",esc=false;for(let i=0;i<s.length;i++){let c=s[i];if(esc){esc=false;continue}if(c==="\\"){esc=true;continue}if(q){if(c===q)q="";continue}if(c==="'"||c==='"')q=c;else if(c==="#")return s.slice(0,i)}return s}
  function expr(s,env){
    const tokens=[];let re=/\s*(f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?|[A-Za-z_]\w*|==|!=|<=|>=|\/\/|\*\*|[+\-*/%<>().,\[\]{}:])/gy,m,pos=0;
    while(pos<s.length){re.lastIndex=pos;m=re.exec(s);if(!m){if(!s.slice(pos).trim())break;fail("SyntaxError","Unsupported expression near "+s.slice(pos))}tokens.push(m[1]);pos=re.lastIndex}
    let i=0;const peek=()=>tokens[i],take=()=>tokens[i++],expect=t=>{if(take()!==t)fail("SyntaxError","Expected "+t)};
    const prec={or:1,and:2,"==":3,"!=":3,"<":3,">":3,"<=":3,">=":3,in:3,"+":4,"-":4,"*":5,"/":5,"//":5,"%":5,"**":6};
    function lookup(n){if(n in env)return env[n];fail("NameError",n+" is not defined")}
    function parse(min=0){
      let t=take(),v;
      if(t===undefined)fail("SyntaxError","Expected a value");
      if(t==="("){v=parse();expect(")")}
      else if(t==="["){v=[];if(peek()!=="]"){do{v.push(parse());if(peek()!==",")break;take()}while(peek()!=="]")}expect("]")}
      else if(t==="{"){v=Object.create(null);if(peek()!=="}"){do{let k=parse();expect(":");v[k]=parse();if(peek()!==",")break;take()}while(peek()!=="}")}expect("}")}
      else if(t==="-"||t==="+"||t==="not"){let a=parse(t==="not"?3:6);v=t==="-"?-a:t==="+"?+a:!a}
      else if(/^\d/.test(t))v=Number(t);
      else if(t[0]==="'"||t[0]==='"'||/^f['"]/.test(t)){
        let f=t[0]==="f";v=t.slice(f?2:1,-1).replace(/\\n/g,"\n").replace(/\\(['"\\])/g,"$1");
        if(f)v=v.replace(/\{([^{}]+)\}/g,(_,part)=>{let [e,fmt]=part.split(":");let x=expr(e,env);let fixed=fmt&&fmt.match(/^\.(\d)f$/);if(fmt&&!fixed)fail("ValueError","Use a format such as .1f");return fixed?Number(x).toFixed(Number(fixed[1])):show(x)});
      }
      else if(t==="True")v=true;else if(t==="False")v=false;else if(t==="None")v=null;else v=lookup(t);
      while(true){
        if(peek()==="."){
          take();let k=take();if(!k||k.startsWith("_"))fail("AttributeError","Invalid attribute");
          if(v instanceof Pin&&["value","on","off"].includes(k))v=v[k].bind(v);
          else if(v===Pin&&["IN","OUT","PULL_UP"].includes(k))v=v[k];
          else if(v instanceof DHT22&&["measure","temperature","humidity"].includes(k))v=v[k].bind(v);
          else if(Array.isArray(v)&&["append","pop"].includes(k)){let a=v;v=k==="append"?x=>{a.push(x);return null}:i=>i===undefined?a.pop():a.splice(i,1)[0]}
          else if(typeof v==="string"&&["upper","lower","strip"].includes(k)){let a=v;v=()=>k==="upper"?a.toUpperCase():k==="lower"?a.toLowerCase():a.trim()}
          else if(v&&Object.getPrototypeOf(v)===null&&k==="get"){let a=v;v=(key,def=null)=>key in a?a[key]:def}
          else if(Object.values(modules).includes(v)&&Object.hasOwn(v,k))v=v[k];
          else fail("AttributeError","Unsupported attribute "+k);
          continue;
        }
        if(peek()==="("){take();let args=[];if(peek()!==")"){do{args.push(parse());if(peek()!==",")break;take()}while(peek()!==")")}expect(")");
          if(typeof v!=="function")fail("TypeError","Value is not callable");v=v===Pin?new Pin(...args):v===DHT22?new DHT22(...args):v(...args);continue}
        if(peek()==="["){take();let k=parse();expect("]");if(Array.isArray(v)||typeof v==="string"){if(k<0)k+=v.length}if(v==null||!(k in Object(v)))fail("KeyError",show(k));v=v[k];continue}
        let op=peek(),p=Object.hasOwn(prec,op)?prec[op]:0;if(!p||p<min)break;take();let b=parse(p+(op==="**"?0:1));
        switch(op){
          case "+":v=Array.isArray(v)&&Array.isArray(b)?v.concat(b):v+b;break;
          case "-":v=v-b;break;case "*":v=v*b;break;
          case "/":case "//":case "%":if(b===0)fail("ZeroDivisionError","division by zero");v=op==="/"?v/b:op==="//"?Math.floor(v/b):((v%b)+b)%b;break;
          case "**":v=v**b;break;case "==":v=v===b;break;case "!=":v=v!==b;break;
          case "<":v=v<b;break;case ">":v=v>b;break;case "<=":v=v<=b;break;case ">=":v=v>=b;break;
          case "and":v=v&&b;break;case "or":v=v||b;break;
          case "in":v=Array.isArray(b)||typeof b==="string"?b.includes(v):v in b;break;
        }
      }return v;
    }
    let v=parse();if(i!==tokens.length)fail("SyntaxError","Unexpected token "+peek());return v;
  }
  try{
    const lines=[];let pending="",indent=0,depth=0;
    for(let raw of source.split(/\r?\n/)){
      let s=uncomment(raw);if(!s.trim())continue;
      if(!pending)indent=s.length-s.trimStart().length;
      pending+=(pending?" ":"")+s.trim();
      let quote="",escaped=false;
      for(let c of s){if(escaped){escaped=false;continue}if(c==="\\"){escaped=true;continue}
        if(quote){if(c===quote)quote="";continue}if(c==="'"||c==='"')quote=c;
        else if("([{".includes(c))depth++;else if(")]}".includes(c))depth--}
      if(depth<0)fail("SyntaxError","Unmatched bracket");
      if(depth===0){lines.push({indent,s:pending});pending=""}
    }
    if(pending)fail("SyntaxError","Unclosed bracket");
    let at=0;
    function block(indent){
      let list=[];
      function body(){if(at>=lines.length||lines[at].indent<=indent)fail("IndentationError","Expected an indented block");return block(lines[at].indent)}
      while(at<lines.length&&lines[at].indent===indent){
        let s=lines[at++].s,n={s};
        if(s.endsWith(":")){
          n.body=body();
          if(s.startsWith("if ")){
            n.branches=[];
            while(at<lines.length&&lines[at].indent===indent&&lines[at].s.startsWith("elif ")){
              let cond=lines[at++].s.slice(5,-1);n.branches.push([cond,body()]);
            }
            if(at<lines.length&&lines[at].indent===indent&&lines[at].s==="else:"){at++;n.other=body()}
          }
          if(s==="try:"){
            n.handlers=[];
            while(at<lines.length&&lines[at].indent===indent&&/^except(?: |:)/.test(lines[at].s)){
              let h=lines[at++].s;n.handlers.push([h.slice(6,-1).trim(),body()]);
            }
            if(at<lines.length&&lines[at].indent===indent&&lines[at].s==="finally:"){at++;n.final=body()}
            if(!n.handlers.length&&!n.final)fail("SyntaxError","try needs except or finally");
          }
        }list.push(n);
      }return list;
    }
    const program=lines.length?block(lines[0].indent):[];
    if(at!==lines.length)fail("IndentationError","Check indentation");
    function exec(nodes,env){
      for(let n of nodes){tick();let s=n.s,m;
        if((m=s.match(/^from (\w+) import (.+)$/))){
          let mod=modules[m[1]];if(!mod)fail("ImportError","Unsupported module "+m[1]);
          for(let part of m[2].split(",")){let [k,alias]=part.trim().split(/\s+as\s+/);if(!Object.hasOwn(mod,k))fail("ImportError","Unknown import "+k);env[alias||k]=mod[k]}
        }
        else if((m=s.match(/^import (\w+)(?: as (\w+))?$/))){if(!modules[m[1]])fail("ImportError","Unsupported module");env[m[2]||m[1]]=modules[m[1]]}
        else if((m=s.match(/^for (\w+) in (.+):$/))){
          for(let v of expr(m[2],env)){tick();env[m[1]]=v;let r=exec(n.body,env);if(r){if(r.flow==="break")break;if(r.flow==="continue")continue;return r}}
        }
        else if((m=s.match(/^if (.+):$/))){
          let chosen=null;if(expr(m[1],env))chosen=n.body;
          else for(let [c,b] of n.branches||[]){if(expr(c,env)){chosen=b;break}}
          let r=exec(chosen||n.other||[],env);if(r)return r;
        }
        else if((m=s.match(/^while (.+):$/))){
          while(expr(m[1],env)){tick();let r=exec(n.body,env);if(r){if(r.flow==="break")break;if(r.flow==="continue")continue;return r}}
        }
        else if((m=s.match(/^def (\w+)\(([^)]*)\):$/))){
          let params=m[2].split(",").map(x=>x.trim()).filter(Boolean).map(x=>x.split("="));
          let defaults=params.map(p=>p[1]===undefined?undefined:expr(p[1],env));
          env[m[1]]=(...args)=>{let local=Object.create(env);params.forEach((p,i)=>{if(i>=args.length&&defaults[i]===undefined)fail("TypeError","Missing argument "+p[0]);local[p[0]]=i<args.length?args[i]:defaults[i]});let r=exec(n.body,local);return r?r.value:null};
        }
        else if(s==="try:"){
          let result=null;
          try{result=exec(n.body,env)}
          catch(e){
            if(e instanceof SimStop)throw e;
            let handled=false;
            for(let [spec,body] of n.handlers){let [kind,alias]=spec.split(/\s+as\s+/);
              if(!kind||kind==="Exception"||(e.kind||"RuntimeError")===kind){if(alias)env[alias]=String(e.message);result=exec(body,env);handled=true;break}}
            if(!handled)throw e;
          }finally{if(n.final){let r=exec(n.final,env);if(r)result=r}}
          if(result)return result;
        }
        else if((m=s.match(/^return(?: (.+))?$/)))return {flow:"return",value:m[1]?expr(m[1],env):null};
        else if(s==="break"||s==="continue")return {flow:s};
        else if((m=s.match(/^raise (.+)$/))){let e=expr(m[1],env);throw e instanceof Error?e:new PyError("RuntimeError",show(e))}
        else if((m=s.match(/^assert (.+)$/))){if(!expr(m[1],env))fail("AssertionError","Assertion failed")}
        else if((m=s.match(/^(\w+)\[(.+)\]\s*=(?!=)\s*(.+)$/))){let a=env[m[1]];if(a==null)fail("NameError",m[1]);a[expr(m[2],env)]=expr(m[3],env)}
        else if((m=s.match(/^(\w+)\s*(\+=|-=|\*=|\/=|=(?!=))\s*(.+)$/))){
          let v=expr(m[3],env);if(m[2]==="=")env[m[1]]=v;
          else{if(!(m[1] in env))fail("NameError",m[1]);let a=env[m[1]];env[m[1]]=m[2]==="+="?a+v:m[2]==="-="?a-v:m[2]==="*="?a*v:a/v}
        }
        else if(s!=="pass")expr(s,env);
      }
    }
    exec(program,root);
    return {output:output.join(""),error:"",events,reads,stopped:false,ms};
  }catch(e){
    if(e instanceof SimStop)return {output:output.join(""),error:"",events,reads,stopped:true,ms};
    return {output:output.join(""),error:(e.kind?e.kind+": ":"")+e.message,events,reads,stopped:false,ms};
  }
}
