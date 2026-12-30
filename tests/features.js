// 새 기능 시험: 읽은 내용 확인·숙소·이동 시간 기억·입국 서류. node tests/features.js (SHOT=폴더 면 스크린샷)
const {open}=require('./h.js');
const L=(f,a,b,d,dep,arr,x={})=>({airline:f.slice(0,2),flight:f.slice(2),from:a,to:b,date:d,dep,arr,...x});
const st=(legs,x={},top={})=>({'chalkak.v1':{trips:[{id:'t1',legs,names:[],passes:[],s:{},check:{},...x}],current:null,theme:'light',...top}});
let bad=0;const ok=(n,c,d)=>{if(!c){bad++;console.log('❌',n,JSON.stringify(d===undefined?'':d).slice(0,400));}};
const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('chalkak.v1')||'{"trips":[]}'));
const shot=async(p,n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${n}.png`});};
const wide=p=>p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('.sheet,.ov-body')].map(e=>e.scrollWidth-e.clientWidth)]);
const scan=async(p,lines)=>{await p.evaluate(ls=>{window.onNativeTicket({ok:true,barcodes:[],lines:ls});},lines);await p.waitForTimeout(100);await p.clock.runFor(1500);await p.waitForTimeout(150);};
const text=p=>p.innerText('#layer');
const jobs={
 async 확인(){const o=await open({native:true}),p=o.page;
  await scan(p,['KE703 2027-01-15','ICN 10:25 NRT 12:50']);let t=await text(p);await shot(p,'1-확인');
  ok('확인 화면',t.includes('읽은 내용이 맞나요')&&t.includes('ICN')&&t.includes('10:25'),t);ok('저장 전에는 안 들어감',(await data(p)).trips.length===0);
  await p.click('[data-act=scan-edit]');await p.fill('[data-f=to]','하네다');await p.fill('[data-f=dep]','11:00');await shot(p,'1-고치기');
  await p.fill('[data-f=from]','도쿄');await p.click('[data-act=scan-save]');t=await text(p);ok('여러 공항이면 물어봄',t.includes('여러 곳'),t);
  await p.fill('[data-f=from]','ICN');await p.click('[data-act=scan-save]');await p.waitForTimeout(200);let d=await data(p);
  ok('고친 값으로 저장',d.trips.length===1&&d.trips[0].legs[0].to==='HND'&&d.trips[0].legs[0].dep==='11:00',d.trips);
  ok('창 닫힘',!(await p.$('#layer .sheet')));
  await scan(p,['TW211','ICN KIX']);t=await text(p);await shot(p,'1-빈값');ok('빈 날짜 칸',t.includes('날짜를 골라 주세요')&&t.includes('출발 시각을 넣어 주세요'),t);
  await p.click('[data-act=scan-save]');t=await text(p);ok('비면 한 번 물어봄',t.includes('한 번 더')&&(await data(p)).trips.length===1,t);
  await p.fill('[data-f=date]','2027-03-02');await p.fill('[data-f=dep]','09:00');await p.click('[data-act=scan-save]');await p.waitForTimeout(200);d=await data(p);ok('채워서 저장',d.trips.length===2&&d.trips.some(x=>x.legs[0].date==='2027-03-02'&&x.legs[0].dep==='09:00'),d.trips);
  await scan(p,['KE705 2027-04-15','ICN 10:25 NRT 12:50']);await p.evaluate(()=>window.onBackKey());await p.waitForTimeout(200);ok('뒤로 가면 물어봄',!!(await p.$('#layer .sheet')));ok('닫으면 저장 안 함',(await data(p)).trips.length===2);
  ok('오류 없음',!o.errs.length,o.errs);await o.close();},
 async 숙소(){const legs=[L('KE703','ICN','NRT','2027-01-02','10:00','12:20'),L('KE704','NRT','ICN','2027-01-05','13:55','16:30')];
  let o=await open({now:'2027-01-02T13:00:00+09:00',store:st(legs)}),p=o.page;
  const has=async()=>p.$$eval('[data-act^=stay]',e=>e.map(x=>x.innerText+x.dataset.code));ok('비행 중 숙소 넣기',(await has()).some(x=>x.includes('넣기')&&x.includes('NRT')),await has());
  await p.click('[data-act=stay-edit]');await p.click('[data-act=stay-save]');ok('빈 주소',(await text(p)).includes('주소를 넣어 주세요'));
  const X='<img src=x onerror=window.__x=1>';await p.fill('#st-name','신주쿠 호텔'+X);await p.fill('#st-addr','東京都新宿区西新宿2-7-2 '+X);await shot(p,'2-넣기');await p.click('[data-act=stay-save]');await p.waitForTimeout(150);
  await p.click('[data-act=stay-show]');await shot(p,'2-보여주기');let t=await text(p);ok('숙소 크게',t.includes('東京都新宿区')&&t.includes('신주쿠 호텔'),t);
  ok('태그 안 들어감',!(await p.evaluate(()=>window.__x||document.querySelector('img[src=x]'))));ok('넘침 없음',(w=>w[1]<=w[0]&&w.slice(2).every(x=>x<=1))(await wide(p)),await wide(p));
  const keep=await data(p);ok('오류 없음(숙소)',!o.errs.length,o.errs);await o.close();
  o=await open({now:'2027-01-03T10:00:00+09:00',store:{'chalkak.v1':keep}});p=o.page;ok('다시 열어도, 현지에서도',(await p.$$('[data-act=stay-show]')).length>0,await p.innerText('#main'));
  await p.click('[data-act=stay-show]');await p.click('[data-act=stay-edit]');await p.click('[data-act=stay-del]');await p.waitForTimeout(150);ok('지우기',!Object.keys((await data(p)).trips[0].stay||{}).length);await o.close();},
 async 이동(){const o=await open({store:st([L('KE703','ICN','NRT','2027-01-10','10:00','12:20')])}),p=o.page;
  await p.click('[data-act=toggle][data-what=travel]');await shot(p,'3-이동');await p.fill('#tv-min','3');await p.click('[data-act=tv-set]');ok('너무 작으면 막음',!Object.keys((await data(p)).travelBy||{}).length);
  await p.fill('#tv-min','200');await p.click('[data-act=tv-set]');let d=await data(p);ok('기억',d.travelBy.ICN===200,d.travelBy);ok('3시간 20분',(await p.innerText('.board')).includes('3시간 20분'));
  await p.evaluate(l=>{upsertTrip([l],null);save();render();},L('KE5','ICN','KIX','2027-02-10','10:00','12:00'));
  ok('새 여행에도 적용',await p.evaluate(()=>{const t=state.trips.find(x=>x.legs[0].flight==='5');return planFor(t,journeysOf(t).js[0]).travel===200;}));
  ok('다른 공항은 기본',await p.evaluate(()=>leavePlan([resolveLeg({airline:'KE',flight:'1',from:'GMP',to:'CJU',date:'2027-02-10',dep:'10:00',arr:'11:00'},0)],{}).travel===60));
  ok('오류 없음(이동)',!o.errs.length,o.errs);await o.close();
  const q=await open({store:st([L('KE703','ICN','NRT','2027-01-10','10:00','12:20')],{},{travelBy:{ICN:-5,'<b>':3,GMP:'x',PUS:45}})});ok('망가진 값',JSON.stringify(await q.page.evaluate(()=>state.travelBy))==='{"PUS":45}');await q.close();},
 async 서류(){const F=(now,legs,x)=>open({native:true,now,store:st(legs,x)});const al=p=>p.evaluate(()=>state.trips.flatMap(alertsFor).filter(a=>a.type==='form').map(a=>a.title+'|'+new Date(a.at).toISOString().slice(0,16)));
  let o=await F('2027-01-02T09:00:00+09:00',[L('KE81','ICN','JFK','2027-02-10','10:00','09:55')]),r=await al(o.page);ok('ESTA 7일 전',r.length===1&&r[0].includes('ESTA')&&r[0].endsWith('2027-02-03T01:00'),r);
  await o.page.evaluate(()=>alertsSheet());await shot(o.page,'4-알림');ok('알림 목록',(await text(o.page)).includes('ESTA'));ok('네이티브로 넘김',await o.page.evaluate(()=>JSON.stringify(window.__calls.filter(c=>c[0]==='scheduleAlerts').pop()||'').includes('ESTA')));await o.close();
  o=await F('2027-01-02T09:00:00+09:00',[L('TG659','ICN','BKK','2027-01-20','09:35','13:35')]);r=await al(o.page);ok('태국 카드',r.length===1&&r[0].endsWith('2027-01-18T01:00'),r);await o.close();
  o=await F('2027-01-19T09:00:00+09:00',[L('TG659','ICN','BKK','2027-01-20','09:35','13:35')]);let t=await o.page.innerText('#main');await shot(o.page,'4-띠');ok('첫 화면 띠',t.includes('제출할 때예요'),t);
  await o.page.click('.note-bar [data-act=checklist]');await o.page.click('[data-check="form:TH:0"]');t=await o.page.innerText('#main');ok('체크하면 사라짐',!t.includes('제출할 때예요'));ok('오류 없음(서류)',!o.errs.length,o.errs);await o.close();
  o=await F('2027-01-02T09:00:00+09:00',[L('KE703','ICN','NRT','2027-01-10','10:00','12:20')]);r=await al(o.page);ok('필요 없는 나라',!r.length,r);await o.close();
  o=await F('2027-01-02T09:00:00+09:00',[L('KE81','ICN','JFK','2027-02-10',null,null)]);r=await al(o.page);ok('시각을 몰라도 알림',r.length===1,r);await o.close();},
 async 크기(){for(const dark of [false,true]){const o=await open({w:320,h:640,dark,native:true,now:'2027-01-19T09:00:00+09:00',store:st([L('TG659','ICN','BKK','2027-01-20','09:35','13:35')],{},{fs:2,theme:dark?'dark':'light',thLight2:1})}),p=o.page;
   const w=async n=>{const v=await wide(p);ok(`320 아주 크게 ${n}`,v[1]<=v[0]&&v.slice(2).every(x=>x<=1),v);await shot(p,`5-${dark?'어두움':'밝음'}-${n}`);};
   await w('첫 화면');await p.click('[data-act=toggle][data-what=travel]');await w('이동');await p.evaluate(()=>staySheet('BKK'));await w('숙소');await p.evaluate(()=>closeSheet());await scan(p,['KE703 2027-01-25','ICN 10:25 NRT 12:50','KE704 2027-01-28','NRT 13:55 ICN 16:30']);await w('확인');await p.click('[data-act=scan-edit]');await w('고치기');{const v=await p.$$eval('.ck-leg input[type=date],.ck-leg input[type=time]',e=>e.map(x=>x.clientWidth));ok('날짜·시각 칸이 안 잘림',v.length>=3&&v.every(x=>x>=130),v);}ok('오류 없음(크기)',!o.errs.length,o.errs);await o.close();}}
};
Promise.all(Object.entries(jobs).map(([n,f])=>f().catch(e=>ok(n+' 멈춤',false,String(e.message).slice(0,300))))).then(()=>{console.log(bad?`문제 ${bad}개`:'✅ 모두 통과');process.exit(bad?1:0);});
