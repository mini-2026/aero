// 실행: REPO=mini-2026/aero APP_VER=<버전> python3 tools/site.py && node tests/regress.js
const {open}=require('./h.js');let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'✅ ':'❌ ')+n+(c?'':' → '+JSON.stringify(x)))};
const L=(f,a,b,d,dep,arr,x={})=>({airline:f.slice(0,2),flight:f.slice(2),from:a,to:b,date:d,dep,arr,...x});
const st=(legs,x={})=>({'chalkak.v1':{trips:[{id:'t1',legs,names:[],passes:[],s:{},check:{},...x}],current:null,theme:'light'}});
(async()=>{
 let {page,errs,close}=await open({});
 const P=l=>page.evaluate(l=>normalizeTextResult(parseOcrLines(l)).map(x=>[x.airline+x.flight,x.from,x.to,x.date,x.dep,x.arr].join(' ')),l);
 const one=async(n,l,e)=>{const r=await P(l);ok(n,r.join('/')===e,r)};
 await one('오후','KE703 2027-01-15|ICN 오후 2:30 NRT 오후 5:00'.split('|'),'KE703 ICN NRT 2027-01-15 14:30 17:00');
 await one('PM 뒤','UA892 15JAN2027|ICN 5:30 PM SFO 11:10 AM'.split('|'),'UA892 ICN SFO 2027-01-15 17:30 11:10');
 await one('PM 앞','UA892 15JAN2027|ICN AM 11:00 NRT PM 1:20'.split('|'),'UA892 ICN NRT 2027-01-15 11:00 13:20');
 await one('12:10 AM','KE1 15JAN2027|KE901 15JAN2027|ICN 12:10 AM CDG 6:00 AM'.split('|'),'KE901 ICN CDG 2027-01-15 00:10 06:00');
 await one('24시간','KE703 15JAN2027|ICN 14:30 NRT 17:00'.split('|'),'KE703 ICN NRT 2027-01-15 14:30 17:00');
 for(const [k,c] of [['도쿄','NRT'],['도쿄','HND'],['오사카','KIX'],['파리','CDG'],['뉴욕','JFK'],['런던','LHR'],['상하이','PVG'],['방콕','BKK'],['타이베이','TPE'],['베이징','PEK'],['San Francisco ','SFO'],['Los Angeles ','LAX']])
  await one(k+'('+c+')',['KE703 2027-01-15',`서울(ICN) 14:30 ${k}(${c}) 17:00`],`KE703 ICN ${c} 2027-01-15 14:30 17:00`);
 await one('공항 이름 옆 코드',['KE703 2027-01-15','ICN 인천 14:30 NRT 도쿄 나리타 17:00'],'KE703 ICN NRT 2027-01-15 14:30 17:00');
 await one('코드 없는 이름',['KE703 2027-01-15','인천 14:30 나리타 17:00'],'KE703 ICN NRT 2027-01-15 14:30 17:00');
 await one('승객 이름',['KE703 2027-01-15','KIM/MINJI','ICN 14:30 NRT 17:00'],'KE703 ICN NRT 2027-01-15 14:30 17:00');
 await one('쌍점 없는 시각',['KE703 02JAN 1025 1250 ICN NRT'],'KE703 ICN NRT 2027-01-02 10:25 12:50');
 await one('이름 끝 MR',['KIM/MINJI MR','7C 1102 2027-01-15','ICN 14:30 NRT 17:00'],'7C1102 ICN NRT 2027-01-15 14:30 17:00');
 await one('날짜가 위(왕복)',['가는날 2027년 2월 5일','TW213 ICN 10:00 KIX 11:50','오는날 2027년 2월 8일','TW214 KIX 13:00 ICN 15:00'],'TW213 ICN KIX 2027-02-05 10:00 11:50/TW214 KIX ICN 2027-02-08 13:00 15:00');
 await one('발행일이 위(왕복)',['발행일 2026-12-01','TW213 2027-02-05 ICN 10:00 KIX 11:50','TW214 2027-02-08 KIX 13:00 ICN 15:00'],'TW213 ICN KIX 2027-02-05 10:00 11:50/TW214 KIX ICN 2027-02-08 13:00 15:00');
 await one('공항·시각이 위(경유)',['2027-01-02','ICN 10:25 HKG 13:05','CX411','HKG 14:45 BKK 16:40','CX705'],'CX411 ICN HKG 2027-01-02 10:25 13:05/CX705 HKG BKK 2027-01-02 14:45 16:40');
 const E='KE703 ICN NRT 2027-01-15 10:25 12:50';
 for(const [n,a,b] of [['코드/이름','ICN/INCHEON 10:25','NRT / Narita 12:50'],['코드/이름 Intl','서울 ICN/Incheon Intl 10:25','NRT/Tokyo Narita 12:50'],['이름 (SEL)','ICN INCHEON (SEL) 10:25','NRT NARITA 12:50'],['이름과 한 줄','NAME HONG/GILDONG FROM ICN TO NRT','10:25 12:50'],['탑승객명','탑승객명 HONG/GILDONG ICN 10:25','NRT 12:50'],['승객 KIM','승객 KIM/MINJI ICN 10:25','NRT 12:50']])await one(n,['KE703 2027-01-15',a,b],E);
 await one('이름 줄 KIM MINJI',['KE703 2027-01-15','KIM MINJI','ICN 10:25 NRT 12:50'],E);
 await one('BKK/Suvarnabhumi',['TG659 2027-01-15','BKK/Suvarnabhumi 10:25 ICN/Incheon 17:50'],'TG659 BKK ICN 2027-01-15 10:25 17:50');
 await one('San Francisco, CA',['UA892 2027-01-15','San Francisco, CA (SFO) 10:25','Los Angeles, CA (LAX) 12:50'],'UA892 SFO LAX 2027-01-15 10:25 12:50');
 await one('줄 넘는 PM',['UA892 15JAN2027 ICN','10:55','PM 1:05 NRT'],'UA892 ICN NRT 2027-01-15 10:55 13:05');
 await one('여행기간 머리말',['여행기간 2027년 1월 2일 ~ 2027년 1월 5일','TW213 2027년 1월 2일 ICN 10:00 KIX 11:50','TW214 KIX 13:00 ICN 15:00'],'TW213 ICN KIX 2027-01-02 10:00 11:50/TW214 KIX ICN 2027-01-05 13:00 15:00');
 await one('25/01/2027',['KE703 25/01/2027 ICN 10:25 NRT 12:50'],'KE703 ICN NRT 2027-01-25 10:25 12:50');
 ok('국내 왕복 짝짓기',await page.evaluate(ls=>{state.trips=[];ls.forEach(l=>upsertTrip([l],null));const r=state.trips.map(t=>t.legs.map(l=>l.date.slice(8)).sort().join('-')).sort().join();state.trips=[];save();return r},[L('KE1','GMP','CJU','2027-01-10','07:00','08:10'),L('KE1','GMP','CJU','2027-01-20','07:00','08:10'),L('KE2','CJU','GMP','2027-01-12','20:00','21:10'),L('KE2','CJU','GMP','2027-01-22','20:00','21:10')])==='10-12,20-22');
 await one('2:40P',['OZ 202 ICN LAX','DEPARTS 02JAN 2:40P ARRIVES 8:40A'],'OZ202 ICN LAX 2027-01-02 14:40 08:40');
 const G=ls=>page.evaluate(ls=>journeysOf({id:'g'+Math.random(),legs:ls}).js.map(j=>j.length).join(),ls);
 ok('후쿠오카 1박',await G([L('KE787','ICN','FUK','2027-01-15','09:00','10:20'),L('KE788','FUK','ICN','2027-01-16','08:00','09:30')])==='1,1');
 ok('제주 당일',await G([L('KE1','GMP','CJU','2027-01-15','07:00','08:10'),L('KE2','CJU','GMP','2027-01-15','20:00','21:10')])==='1,1');
 ok('경유는 그대로',await G([L('CX411','ICN','HKG','2027-01-15','10:25','13:05'),L('CX705','HKG','BKK','2027-01-15','14:45','16:40')])==='2');
 const T=(a,b)=>page.evaluate(([a,b])=>transferInfo(resolveLeg(a,0),resolveLeg(b,1)),[a,b]);
 let x=await T(L('KE17','ICN','LAX','2027-01-15','14:30','08:40'),L('AA1','LAX','JFK','2027-01-15','10:30','19:00'));ok('미국 환승 110분은 빠듯',x.entry&&x.level==='bad',x);
 x=await T(L('CX411','ICN','HKG','2027-01-15','10:25','13:05'),L('CX705','HKG','BKK','2027-01-15','14:45','16:40'));ok('홍콩 환승 100분',!x.entry&&x.level==='warn',x);
 const A=v=>page.evaluate(v=>[readAptInput(v),readAptInput.many],v);
 for(const [v,e] of [['ICN','ICN'],['인천공항','ICN'],['나리타','NRT'],['호치민','SGN'],['los angeles','LAX'],['San Francisco','SFO'],['푸켓','HKT'],['괌','GUM'],['JFK New York','JFK'],['NRT Narita','NRT']]){const r=await A(v);ok('공항 입력 '+v,r[0]===e,r)}
 for(const v of ['도쿄','서울','런던','Tokyo','Paris','대만','상해']){const r=await A(v);ok('여러 공항 '+v,!r[0]&&r[1]&&r[1].length>1,r)}
 ok('없는 날짜',await page.evaluate(()=>cleanDate('2027-02-30')===null&&cleanDate('2028-02-29')==='2028-02-29'));
 // 여행 두 개로 나뉘지 않기
 ok('제주 2박·나리타/하네다 묶기',await page.evaluate(([a,b,c,d])=>{state.trips=[];upsertTrip([a],null);upsertTrip([b],null);const n=state.trips.length;upsertTrip([c],null);upsertTrip([d],null);const r=[n,state.trips.length];state.trips=[];save();return r.join()},[L('KE1','GMP','CJU','2027-01-15','07:00','08:10'),L('KE2','CJU','GMP','2027-01-17','20:00','21:10'),L('KE703','ICN','NRT','2027-03-01','10:00','12:20'),L('KE2102','HND','GMP','2027-03-04','12:00','14:30')])==='1,2');
 // 직접 입력 → 저장 → 새로고침
 await page.reload();await page.waitForTimeout(300);await page.click('[data-act=manual]');await page.fill('#ef-flight','KE703');await page.fill('#ef-date','2027-01-15');await page.fill('#ef-from','인천공항');await page.fill('#ef-to','도쿄');await page.fill('#ef-dep','10:00');await page.fill('#ef-arr','12:20');await page.click('[data-act=save-leg]');
 ok('도쿄는 고르게',(await page.innerText('#ef-err')).includes('여러 곳'));await page.fill('#ef-to','나리타');await page.click('[data-act=save-leg]');await page.waitForTimeout(200);await page.reload();await page.waitForTimeout(300);
 ok('저장 유지',(await page.innerText('#main')).includes('KE 703'));
 // 준비물: 자리 유지·적다 닫기·초점
 await page.click('[data-act=checklist]');await page.evaluate(()=>{document.querySelector('.sheet').scrollTop=9999});const y0=await page.evaluate(()=>document.querySelector('.sheet').scrollTop);await page.locator('.sheet [data-act=pack-add][data-text]').first().click();const y1=await page.evaluate(()=>document.querySelector('.sheet').scrollTop);ok('준비물 누른 뒤 자리 유지',y0>50&&Math.abs(y1-y0)<120,[y0,y1]);
 await page.fill('#pk-in','목도리');await page.evaluate(()=>onBackKey());ok('적다 닫으면 묻기',await page.locator('.leave-ask').count()===1);await page.locator('.la-drop').click();
 await page.focus('[data-act=tz]');await page.keyboard.press('Enter');for(let i=0;i<15;i++)await page.keyboard.press('Tab');ok('Tab이 창 안에서만',await page.evaluate(()=>!!document.activeElement.closest('#layer')));await page.keyboard.press('Escape');ok('닫으면 누른 버튼으로',await page.evaluate(()=>document.activeElement.dataset.act==='tz'));
 ok('오류 없음',!errs.length,errs);await close();
 // 시점별 첫 카드
 const cx=[L('CX411','ICN','HKG','2027-01-02','10:25','13:05'),L('CX705','HKG','BKK','2027-01-02','14:45','16:40'),L('TG658','BKK','ICN','2027-01-07','23:30','07:00')];
 for(const [n,now,e] of [['집','2027-01-01T20:00','공항으로 출발'],['공항','2027-01-02T08:30','탑승 시작'],['환승 비행 중','2027-01-02T12:00','홍콩에서 갈아탈 편'],['환승 중','2027-01-02T14:30','환승 · 다음 편 출발'],['마지막 비행','2027-01-02T17:00','도착 예정'],['도착 직후','2027-01-02T19:00','도착'],['현지','2027-01-04T12:00','공항으로 출발']]){
  const o=await open({now:now+':00+09:00',native:true,store:st(cx)});const t=await o.page.locator('.board .eyebrow').innerText();ok('첫 카드 '+n,t===e&&!o.errs.length,[t,o.errs]);
  if(process.env.SHOT)await o.page.screenshot({path:process.env.SHOT+'/now-'+n+'.png'});
  if(n==='집'){await o.page.click('#ver');await o.page.waitForTimeout(300);ok('앱에 새 버전 확인 버튼',await o.page.evaluate(()=>[...document.querySelectorAll('*')].some(e=>e.shadowRoot&&e.shadowRoot.querySelector('[data-chk]'))));}
  await o.close();}
 // 인천 실시간: 결항·자정 넘는 지연·다른 날 자료
 const rtT=async(item)=>{const o=await open({now:'2027-01-02T12:00:00+09:00',native:true,store:st([L('KE703','ICN','NRT','2027-01-02','23:40','02:00')])});const r=await o.page.evaluate(async item=>{state.icnKey='k';NATIVE.httpGet=(id)=>setTimeout(()=>onNativeHttp(id,200,JSON.stringify({response:{body:{items:[item]}}})),0);const p=refreshLive(true);await p;const n=nextLeave();return {al:allAlerts().length,main:document.querySelector('#main').innerText,dep:n&&new Date(n.p.f.depMs).toISOString()}},item);await o.close();return r};
 let q=await rtT({flightId:'KE703',scheduleDateTime:'202701022340',estimatedDateTime:'202701030050',remark:'지연'});ok('자정 넘는 지연',q.dep==='2027-01-02T15:50:00.000Z'&&q.al>0,q.dep);
 q=await rtT({flightId:'KE703',scheduleDateTime:'202701022340',estimatedDateTime:'202701022340',remark:'결항'});ok('결항 안내·알림 멈춤',q.al===0&&q.main.includes('결항이에요')&&!q.main.includes('공항으로 출발'),q);
 q=await rtT({flightId:'KE703',scheduleDateTime:'202701012340',estimatedDateTime:'202701012100',gatenumber:'99'});ok('다른 날 자료 안 씀',!q.main.includes('99')&&q.dep==='2027-01-02T14:40:00.000Z',q.dep);
 {const o=await open({now:'2027-01-02T13:05:00+09:00',native:true,store:st([L('KE703','ICN','NRT','2027-01-02','10:00','12:20')],{rt:{'KE703|2027-01-02|ICNNRT':{newDep:'13:00',newDate:'2027-01-02',status:'지연',at:1}}})});const t=await o.page.innerText('.board');ok('지연 출발이면 도착도 늦춤',t.includes('도착 예정')&&t.replace(/\s/g,'').includes('15:20'),t);await o.close();}
 {const o=await open({now:'2027-01-02T14:30:00+09:00',store:st([L('CX411','ICN','HKG','2027-01-02','10:25','13:05'),L('CX705','HKG','BKK','2027-01-02',null,null)])});const t=await o.page.innerText('.board');ok('다음 편 시각 없는 환승',t.includes('홍콩 도착')&&t.includes('출발 시각이 아직 없어요'),t);await o.close();}
 {const o=await open({store:st([L('KE703','ICN','NRT','2027-02-30','10:00','12:20')])});ok('이상한 날짜도 구간은 남김',(await o.page.innerText('#main')).includes('KE 703')&&!o.errs.length,o.errs);await o.close();}
 // 망가진 백업 값
 {const s=st(cx,{rt:{'CX411|2027-01-02|ICNHKG':{newDep:'엉망',status:5}},s:{'CX411|2027-01-02|ICNHKG':{travel:'x'}},wx:{a:3},df:[{a:'z'}]});const o=await open({store:s});ok('망가진 값에도 첫 화면',(await o.page.innerText('#main')).includes('CX 411')&&!o.errs.length,o.errs);await o.close();}
 // 중국 2027·미국 시차
 {const o=await open({native:true,store:st([L('MU5042','ICN','PVG','2027-01-10','10:00','11:00')])});await o.page.click('[data-act=checklist]');ok('중국 2027 경고 없음',!(await o.page.innerText('.sheet')).includes('기한 뒤'));await o.close();}
 {const o=await open({store:st([L('KE17','ICN','LAX','2027-01-10','14:30','08:40')])});await o.page.click('[data-act=tz]');const t=await o.page.innerText('.sheet');ok('LA 시차 7시간·일찍 자기',t.includes('7시간만')&&t.includes('일찍 자고'),t);await o.close();}
 // 화면 크기: 넘침·창 제목
 for(const [w,h] of [[320,640],[360,740],[430,930]])for(const fs of [0,2]){const s=st([L('KE1','ICN','LAX','2027-01-10','14:30','08:40'),L('AR1','LAX','EZE','2027-01-10','14:30','05:40')]);s['chalkak.v1'].fs=fs;
  const o=await open({w,h,native:true,store:s});const r=await o.page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,[...document.querySelectorAll('#main .code')].some(e=>e.scrollWidth>e.parentElement.clientWidth+1)]);let tops=[];
  for(const a of ['trips','alerts','checklist','apt-notes','tz','share-arr']){const b=o.page.locator('[data-act="'+a+'"]').first();if(!await b.count())continue;await b.click();tops.push(await o.page.evaluate(()=>Math.round(document.querySelector('.sheet .x').getBoundingClientRect().top)));await o.page.evaluate(()=>closeSheet());}
  ok(`화면 ${w} 글자 ${fs}`,r[0]===w&&r[1]<=w&&!r[2]&&tops.every(t=>t>=0),[r,tops]);if(process.env.SHOT)await o.page.screenshot({path:`${process.env.SHOT}/sz-${w}-${fs}.png`,fullPage:true});await o.close();}
 console.log(bad?`❌ ${bad}개 실패`:'✅ 모두 통과');process.exit(bad?1:0);
})();
