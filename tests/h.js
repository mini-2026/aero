// 공용 테스트 도구: const {open}=require('../h.js'); const {page,ctx,errs,native,close}=await open({w:360,h:740,dark:false,now:'2026-12-30T10:00:00+09:00',store:{},native:false,tz:'Asia/Seoul'})
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=process.env.AERO_SITE||path.join(__dirname,'../_site');const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json','.txt':'text/plain'};
exports.open=async(o={})=>{o={w:360,h:740,tz:'Asia/Seoul',...o};
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:o.w,height:o.h},locale:'ko-KR',timezoneId:o.tz,isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:o.dark?'dark':'light',serviceWorkers:'block',acceptDownloads:true});
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());
  if(u.protocol==='blob:'||u.protocol==='data:')return r.continue();
  if(u.host==='mini-2026.github.io'&&u.pathname.startsWith('/aero/')){let f=path.join(ROOT,decodeURIComponent(u.pathname.slice(5)));if(f.endsWith('/'))f+='index.html';if(!f.startsWith(ROOT)||!fs.existsSync(f))return r.fulfill({status:404,body:''});return r.fulfill({body:fs.readFileSync(f),contentType:T[path.extname(f)]||'application/octet-stream'});}
  if(o.offline)return r.abort();
  if(u.host==='api.github.com')return r.fulfill({json:{tag_name:o.tag||'v2.0.11',name:o.tag||'v2.0.11',assets:[]}});
  if(u.host==='open.er-api.com')return r.fulfill({json:{result:'success',time_last_update_unix:1798588800,rates:{USD:1,KRW:1400,JPY:150,THB:34,HKD:7.8,EUR:.92,CNY:7.2,TWD:32,VND:25000,GBP:.78,PHP:57,SGD:1.33,AUD:1.5}}});
  if(u.host==='api.open-meteo.com'){const s=u.searchParams.get('start_date')||'2027-01-02';return r.fulfill({json:{daily:{time:[s],weather_code:[61],temperature_2m_max:[14],temperature_2m_min:[5],precipitation_probability_max:[40]}}});}
  return r.abort();});
 const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await page.clock.install({time:new Date(o.now||'2026-12-30T10:00:00+09:00')});
 // store: localStorage 초깃값(처음 한 번만), native:true 면 폰 앱 브리지 흉내(호출은 window.__calls에 기록)
 await page.addInitScript(({s,n})=>{if(!localStorage.getItem('__seed')){localStorage.setItem('__seed','1');for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]));}
  if(n){window.__calls=[];const m={};for(const f of ['backupOpen','backupSave','checkUpdate','httpGet','openApp','openIeum','pick','scheduleAlerts','setAlarm','setBrightness','share','updateWidget','updateInBrowser'])m[f]=(...a)=>{window.__calls.push([f,...a])};window.TicketNative=m;}},{s:o.store||{},n:!!o.native});
 await page.goto('https://mini-2026.github.io/aero/app/');await page.waitForTimeout(300);
 return {b,ctx,page,errs,close:()=>b.close()};};
