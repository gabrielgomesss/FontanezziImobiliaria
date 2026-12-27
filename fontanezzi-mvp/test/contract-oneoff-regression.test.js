import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
test('contract detail exposes admin-only oneoff entry and retains contract and mode',()=>{
 const detail=app.slice(app.indexOf('async function showContract(cid)'),app.indexOf('async function showContract(cid)')+6000);
 assert.match(detail,/me\.role==='admin'\?'<button class="btn" id="expenseConfig">Lançamentos recorrentes<\/button><button class="btn" id="oneoffExpenseConfig">Lançamentos avulsos<\/button>/);
 assert.match(detail,/querySelector\('#oneoffExpenseConfig'\)\?\.addEventListener\('click',\(\)=>\{w\.remove\(\);showExpenses\(cid,true\)\}\)/);
 const expenses=app.slice(app.indexOf('async function showExpenses(cid'));
 assert.match(expenses,/cid\|\|Number\(b\.contract_id\)/);
 assert.match(expenses,/if\(cid\)await showExpenses\(cid,oneoff\)/);
});
