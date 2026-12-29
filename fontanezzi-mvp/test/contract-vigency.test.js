import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
test('property contracts separate scheduled, current, draft and historical contracts',()=>{
 const fn=new Function(app.slice(app.indexOf('function contractGroup('),app.indexOf('async function renderProperty()'))+';return contractGroup')();
 const c={status:'active',start_date:'2026-12-29',end_date:'2027-12-31'};
 assert.equal(fn(c,'2026-12-28'),'scheduled');
 assert.equal(fn(c,'2026-12-29'),'active');
 assert.equal(fn(c,'2027-12-31'),'active');
 assert.equal(fn(c,'2028-01-01'),'history');
 assert.equal(fn({...c,status:'ended'},'2026-12-28'),'history');
 assert.equal(fn({...c,status:'draft'},'2026-12-28'),'draft');
 assert.match(app,/Contratos programados/);
});
