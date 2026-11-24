import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(request) {
  const source = fs.readFileSync('src/components/admin/dashboard/useDashboardLiveData.ts', 'utf8') + '\nexport { fetchMembers, fetchTrainers, fetchTransactions };';
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports = {};
  vm.runInNewContext(code, { exports, require: (name) => name === '@/lib/api-client' ? { api: { get: request } } : {}, Date, Number, Error });
  return exports;
}

test('member counts traverse recent pages and stop at older registrations', async () => {
  const recent = new Date(Date.now() - 86400000).toISOString();
  const old = new Date(Date.now() - 8 * 86400000).toISOString();
  const pages = [];
  const { fetchMembers } = load(async (_url, { params }) => {
    pages.push(params.page);
    return { summaryStats: { total: 52 }, meta: { totalPages: 3 }, data: params.page === 1
      ? [{ cus_id: '1', fullName: 'Member', createdAt: recent }]
      : [{ cus_id: '2', fullName: 'Older', createdAt: old }] };
  });
  const data = await fetchMembers();
  assert.equal(data.total, 52);
  assert.equal(data.recentCount, 1);
  assert.equal(data.activities[0].text, 'Member registered as a customer');
  assert.deepEqual(pages, [1, 2]);
});

test('invalid customer data is not presented as a zero count', async () => {
  const { fetchMembers } = load(async () => ({ data: [], meta: { totalPages: 1 } }));
  await assert.rejects(fetchMembers());
});

test('trainer summary and transaction activities use API values', async () => {
  const { fetchTrainers, fetchTransactions } = load(async (url) => url.includes('trainers')
    ? { summary: { activeTrainers: 3, pendingTrainers: 2 } }
    : { data: [{ pay_id: 'p1', invoice_code: 'INV-1', status: 'PAID', payment_time: '2026-01-01T00:00:00Z' }] });
  const trainers = await fetchTrainers();
  assert.equal(trainers.activeTrainers, 3);
  assert.equal(trainers.pendingTrainers, 2);
  const activities = await fetchTransactions();
  assert.equal(activities[0].text, 'Transaction INV-1 — PAID');
});

test('dashboard no longer displays fabricated figures and activities', () => {
  const page = fs.readFileSync('src/app/admin/dashboard/page.tsx', 'utf8');
  assert.doesNotMatch(page, /324 Members|16 PTs|\+42|Pham Hoang D|checked 27 pending transactions/);
  assert.match(page, /useDashboardLiveData/);
});
