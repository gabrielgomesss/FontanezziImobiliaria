import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
test('contract detail exposes admin-only oneoff entry and retains contract and mode',()=>{
 const detail=app.slice(app.indexOf('async function showContract(cid)'),app.indexOf('async function showContract(cid)')+6000);
 assert.match(detail,/me\.role==='admin'\?'<button class="btn" id="expenseConfig">Lançamentos recorrentes<\/button><button class="btn" id="oneoffExpenseConfig">Lançamentos avulsos<\/button>/);
 assert.match(detail,/querySelector\('#oneoffExpenseConfig'\)\?\.addEventListener\('click',\(\)=>\{showExpenses\(cid,true,\(\)=>showContract\(cid\)\)\}\)/);
 const expenses=app.slice(app.indexOf('async function showExpenses(cid'));
 assert.match(expenses,/cid\|\|Number\(b\.contract_id\)/);
 assert.match(expenses,/if\(cid\)await showExpenses\(cid,oneoff,onSaved,combinedOnly\)/);
});

test('contract page exposes consolidated expenses and dedicated modal',()=>{
 assert.match(app,/function rentExtrasPanel/);
 assert.match(app,/showExpenses\(cid,true,\(\)=>showContract\(cid\),true\)/);
 assert.match(app,/name="collection_mode" value="combined"/);
 assert.match(app,/if\(contractPage!==cid\)return/);
});

test('saving from contract refreshes the same page without reopening the modal',()=>{
 const expenses=app.slice(app.indexOf('async function showExpenses(cid'));
 assert.match(expenses,/if\(onSaved\)\{if\(contractPage===cid\)await onSaved\(\)\}else\{await load\(\)/);
 assert.match(expenses,/collection_mode:b.collection_mode/);
});

test('contract layout keeps expense details without redundant monthly summary',()=>{
 const panel=app.slice(app.indexOf('function rentExtrasPanel'),app.indexOf('async function showContract(cid)'));
 assert.doesNotMatch(panel,/Resumo por competência/);
 assert.match(panel,/Categoria.*Descrição.*Competência.*Valor.*Situação/);
 assert.match(app,/contract-detail-panel/);
 assert.match(app,/modalbg expense-overlay/);
 assert.match(app,/modal expense-dialog/);
 assert.match(app,/panel expense-series-card/);
});

test('rent total includes only noncancelled extras for selected month',()=>{
 const fn=app.slice(app.indexOf('function rentTotal('),app.indexOf('function rentMonth('));
 const total=new Function(fn+';return rentTotal')();
 assert.equal(total({rent:1000},[{due_date:'2027-01-10',amount_cents:5000},{due_date:'2027-01-10',amount_cents:3000,payment_id:1},{due_date:'2027-02-10',amount_cents:5000},{due_date:'2027-01-10',amount_cents:9000,cancelled:1}],'2027-01'),1080);
 assert.equal(total({rent:1000},[],'2027-01'),1000);
 assert.match(app,/id="rentTotalMonth"/);
});
