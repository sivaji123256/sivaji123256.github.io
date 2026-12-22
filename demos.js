(()=>{
const $=i=>document.getElementById(i),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const mk=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};

/* Newsroom */
const S=[["Port trials cranes that drive themselves","Trade journal",0],["Hospital uses AI to read scans overnight","News site",1],["Driverless cranes arrive at container port","Tech blog",0],["New small language model runs on a laptop","Research feed",2],["Overnight scan reading goes live at hospital","Press release",1],["Autonomous cranes: first month at the port","Newsletter",0]];
const C=[["Port trials cranes that drive themselves","A container port is testing cranes that move boxes without a driver. Staff watch from a control room and can stop them at any time."],["Hospital uses AI to read scans overnight","Scans taken at night are sorted by urgency before doctors arrive. A radiologist still signs every report."],["New small language model runs on a laptop","The model works offline on an ordinary laptop, which suits teams that cannot send data to the cloud."]];
let step=0,pick=[null,null,null];
const list=$("news"),go=$("news-go"),msg=$("news-say");
const N=[["Merge duplicates","Six stories came in. Several describe the same event."],["Write summaries","Six became three. Each keeps links to all its sources."],["Send the newsletter","Agents wrote these. Nothing goes out until you approve it."],["Start again",""]];
function news(){
 list.innerHTML="";
 if(step===0)S.forEach(s=>list.append(mk("li","","<div><b>"+s[0]+"</b><small>"+s[1]+"</small></div>")));
 else C.forEach((c,i)=>{
  if(step===3&&!pick[i])return;
  const src=S.filter(s=>s[2]===i).map(s=>s[1]),li=mk("li",pick[i]===true?"ok":pick[i]===false?"no":"","<div><b>"+c[0]+"</b><small>"+(src.length>1?src.length+" sources: ":"1 source: ")+src.join(", ")+"</small>"+(step>1?"<p>"+c[1]+"</p>":"")+"</div>");
  if(step===2)[["Approve",true],["Reject",false]].forEach(([n,v])=>{const b=mk("button","tog",n);b.type="button";b.setAttribute("aria-pressed",pick[i]===v);b.setAttribute("aria-label",n+": "+c[0]);b.onclick=()=>{pick[i]=v;news();list.children[i].querySelectorAll("button")[v?0:1].focus()};li.append(b)});
  list.append(li)});
 const yes=pick.filter(Boolean).length,left=pick.filter(p=>p===null).length;
 go.textContent=N[step][0];go.disabled=step===2&&(left>0||!yes);
 msg.textContent=step===3?"Sent with "+yes+(yes===1?" story":" stories")+". You were the last check.":step===2&&!left?(yes?yes+" approved. Ready to send.":"Approve at least one story to send an issue."):N[step][1];
}
go.onclick=()=>{step=(step+1)%4;if(!step)pick=[null,null,null];news()};news();

/* Tenders */
const K=["Computer vision","Arabic language AI","Forecasting","Sensors","Cloud","Cybersecurity"],on=new Set([0,2,4]);
const B=[["Smart parking cameras for a city centre",[0,3,4]],["Arabic assistant for a public service portal",[1,4,5]],["Early fault warning for pumping stations",[2,3]],["Security monitoring for a hospital group",[4,5]],["Passenger forecasts for a metro line",[2,0]]].map(([t,n])=>{const li=mk("li","",'<div class="t">'+t+'<span></span></div><div class="bar"><i></i></div><small></small>');return{t,n,li}});
const bids=$("bids");
function rank(){
 const was=new Map(B.map(b=>[b,b.li.isConnected?b.li.getBoundingClientRect().top:null]));
 B.forEach(b=>{b.s=b.n.filter(i=>on.has(i)).length/b.n.length;const miss=b.n.filter(i=>!on.has(i)).map(i=>K[i].replace(/^[CFS]/,c=>c.toLowerCase()));
  b.li.querySelector("span").textContent=b.s===1?"Bid":b.s>=.5?"Review":"Skip";
  b.li.querySelector("i").style.width=b.s*100+"%";
  b.li.querySelector("small").textContent=b.s===1?"Past work covers every requirement.":"No past work in "+miss.join(" or ")+"."});
 [...B].sort((a,b)=>b.s-a.s).forEach(b=>bids.append(b.li));
 if(!calm)B.forEach(b=>{const w=was.get(b);if(w==null)return;const d=w-b.li.getBoundingClientRect().top;if(d)b.li.animate([{transform:"translateY("+d+"px)"},{transform:"none"}],{duration:420,easing:"cubic-bezier(.2,.7,.2,1)"})});
}
K.forEach((k,i)=>{const b=mk("button","tog",k);b.type="button";b.setAttribute("aria-pressed",on.has(i));b.onclick=()=>{on.has(i)?on.delete(i):on.add(i);b.setAttribute("aria-pressed",on.has(i));rank()};$("skills").append(b)});rank();

/* Golden parameters */
const tag=(c,t)=>'<b class="'+c+'">'+t+"</b> ",num=(v,g,t,u)=>Math.abs(v-g)<=t?["p",tag("yes","Pass")+"Rule: "+v+" "+u+" is within the limit."]:["f",tag("bad","Flag")+"Rule: "+v+" "+u+" is "+(v>g?"above":"below")+" the limit by "+(Math.abs(v-g)-t)+" "+u+"."];
const P=[
{n:"Design pressure",g:"40 bar, give or take 2",r:[30,50,41],f:v=>num(+v,40,2,"bar"),u:"bar"},
{n:"Flow rate",g:"120 m³/h, give or take 5",r:[100,140,131],f:v=>num(+v,120,5,"m³/h"),u:"m³/h"},
{n:"Operating temperature",g:"65 °C, give or take 2",o:["149 °F","65 °C","165 °F"],f:v=>v==="65 °C"?["p",tag("yes","Pass")+"Rule: exact match."]:v==="149 °F"?["r",tag("ask","Pass, with reasoning")+"The units differ, so the rule stops. The model converts 149 °F to 65 °C and code confirms the sum."]:["f",tag("bad","Flag")+"The model converts 165 °F to 73.9 °C. The rule then finds it over the limit."]},
{n:"Pipe material",g:"SS 316L",o:["EN 1.4404","SS 316L","SS 304"],f:v=>v==="SS 316L"?["p",tag("yes","Pass")+"Rule: exact match."]:v==="EN 1.4404"?["r",tag("ask","Pass, with reasoning")+"The text differs, but EN 1.4404 is the European name for 316L."]:["f",tag("bad","Flag")+"SS 304 is a different grade with less corrosion resistance. Sent to an engineer."]}];
const res=[];
const total=()=>{const c=k=>res.filter(r=>r===k).length;$("chk-say").textContent=c("p")+" passed by rule, "+c("r")+" needed reasoning, "+c("f")+" flagged for an engineer."};
P.forEach((p,i)=>{const id="p"+i,li=mk("li","",'<label for="'+id+'">'+p.n+"<small>Approved: "+p.g+"</small></label>"+(p.r?'<input id="'+id+'" type="range" min="'+p.r[0]+'" max="'+p.r[1]+'" value="'+p.r[2]+'">':'<select id="'+id+'">'+p.o.map(o=>"<option>"+o+"</option>").join("")+"</select>")+"<output></output>");
 const c=li.querySelector("input,select"),run=()=>{const[k,h]=p.f(c.value);res[i]=k;li.querySelector("output").innerHTML=h;if(p.u)c.setAttribute("aria-valuetext",c.value+" "+p.u);total()};c.oninput=run;$("chk").append(li);run()});

/* Forecast */
const LIM=6,END=160,noise=t=>.16*Math.sin(t*2.1)+.13*Math.sin(t*5.7+1)+.12*Math.sin(t*.9),Y=t=>2+.012*t+.9*Math.exp((t-120)/22)+.14*Math.sin(t*2*Math.PI/7)+noise(t);
const box=$("plot"),day=$("day"),tip=mk("div","tip");tip.hidden=true;
let F,W;const H=290,L=30,Rt=8,Tp=24,Bt=30,x=t=>L+t/END*(W-L-Rt),y=v=>Tp+(1-v/8)*(H-Tp-Bt);
function fit(T){const n=24;let a=0,b=0,c=0,d=0;for(let t=T-n+1;t<=T;t++){a+=t;b+=Y(t);c+=t*t;d+=t*Y(t)}
 const m=(n*d-a*b)/(n*c-a*a),k=(b-m*a)/n;let e=0;for(let t=T-n+1;t<=T;t++)e+=(Y(t)-k-m*t)**2;e=Math.sqrt(e/(n-2));
 const f=t=>k+m*t,w=t=>1.64*e*Math.sqrt(1+(t-T)/6);return{T,f,w,to:Math.min(END,T+45)}}
const path=(a,b,f)=>{let s="";for(let t=a;t<=b;t++)s+=(s?"L":"M")+x(t).toFixed(1)+" "+y(f(t)).toFixed(1);return s};
function draw(){
 W=box.clientWidth;const T=+day.value;F=fit(T);let hit=null,book=null;
 for(let t=T+1;t<=F.to;t++)if(F.f(t)+F.w(t)>=LIM){hit=t;break}
 if(hit){for(let t=hit-1;t>T&&t>=hit-8;t--)if(t%7===2){book=t;break}if(!book)book=T+1}
 let up="",dn="";for(let t=T;t<=F.to;t++){const X=x(t).toFixed(1);up+=(up?"L":"M")+X+" "+y(Math.min(8,F.f(t)+F.w(t))).toFixed(1);dn="L"+X+" "+y(F.f(t)-F.w(t)).toFixed(1)+dn}
 const g=[2,4,6].map(v=>'<text x="0" y="'+(y(v)+5)+'">'+v+"</text>"+(v<6?'<path d="M'+L+" "+y(v)+"H"+(W-Rt)+'" stroke="#28364b"/>':"")).join("")+[0,40,80,120,160].map(t=>'<text x="'+x(t)+'" y="'+(H-6)+'" text-anchor="'+(t===160?"end":"middle")+'">'+(t?t:"Day 0")+"</text>").join("");
 box.querySelector("svg").innerHTML=g+'<path d="M'+L+" "+y(LIM)+"H"+(W-Rt)+'" stroke="#ff778f" stroke-width="2"/><text x="'+(L+6)+'" y="'+(y(LIM)-8)+'">Wear limit</text><path d="'+up+dn+'Z" fill="#79e5d8" opacity=".18"/><path d="'+path(T,F.to,F.f)+'" fill="none" stroke="#79e5d8" stroke-width="2" stroke-dasharray="6 5"/><path d="'+path(0,T,Y)+'" fill="none" stroke="#79e5d8" stroke-width="2" stroke-linejoin="round"/><circle cx="'+x(T)+'" cy="'+y(Y(T))+'" r="5" fill="#79e5d8" stroke="#161b2a" stroke-width="2"/>'+(book?'<path d="M'+x(book)+" "+Tp+"V"+(H-Bt)+'" stroke="#c6b9ff" stroke-width="2"/><text x="'+x(book)+'" y="14" text-anchor="'+(x(book)>W-60?"end":"middle")+'" style="fill:#c6b9ff;font-weight:700">Service</text>':"")+'<path id="cross" stroke="#c6b9ff" opacity=".5"/>';
 $("day-n").textContent=T;tip.hidden=true;
 $("fc-say").textContent=hit?"Wear could reach the limit by day "+hit+". Service is booked for day "+book+(book%7===2?", the quietest day of that week.":", as soon as possible."):"No service needed in the next "+(F.to-T)+" days. A fixed schedule might have stopped this machine for nothing.";
}
box.append(tip);
box.onpointermove=e=>{const t=Math.round((e.clientX-box.getBoundingClientRect().left-L)/(W-L-Rt)*END);if(t<0||t>F.to){box.onpointerleave();return}
 const past=t<=F.T,v=past?Y(t):F.f(t);$("cross").setAttribute("d","M"+x(t)+" "+Tp+"V"+(H-Bt));tip.hidden=false;tip.innerHTML="Day "+t+"<br>"+(past?"Measured ":"Forecast ")+v.toFixed(1);tip.style.left=Math.min(Math.max(0,x(t)+10),W-tip.offsetWidth)+"px"};
box.onpointerleave=()=>{tip.hidden=true;$("cross").removeAttribute("d")};
let timer;const play=$("day-go"),stop=()=>{clearInterval(timer);timer=0;play.textContent="Play the days"};
play.onclick=()=>{if(timer)return stop();if(+day.value>=+day.max)day.value=day.min;play.textContent="Pause";timer=setInterval(()=>{day.value=+day.value+1;draw();if(+day.value>=+day.max)stop()},90)};
day.oninput=()=>{stop();draw()};new ResizeObserver(draw).observe(box);
})();

