const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/pages/admin/account-manage/accountManage.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const accountModule = { exports: {} };
vm.runInNewContext(compiled, accountModule);
const { getAccountListPage } = accountModule.exports;

const accounts = [
  { memberId: 1, name: 'Alice', email: 'alice@example.com', status: 'active', roleType: 'ROLE_회원' },
  { memberId: 2, name: 'Bob', email: 'bob@example.com', status: 'suspended', roleType: 'ROLE_회원' },
  { memberId: 3, name: 'Carol', email: 'admin@example.com', status: 'active', roleType: 'ROLE_관리자' },
  { memberId: 4, name: 'Dave', email: 'dave@example.com', status: 'suspended', roleType: 'ROLE_관리자' },
];
const emptyFilters = { search: '', statuses: [], roles: [] };
const ids = (result) => Array.from(result.accounts, (account) => account.memberId);

test('no selected filters includes all accounts and preserves their order', () => {
  assert.deepEqual(ids(getAccountListPage(accounts, emptyFilters, 1)), [1, 2, 3, 4]);
});

test('search ignores surrounding whitespace and case, matching either name or email', () => {
  assert.deepEqual(ids(getAccountListPage(accounts, { ...emptyFilters, search: ' ALICE ' }, 1)), [1]);
  assert.deepEqual(ids(getAccountListPage(accounts, { ...emptyFilters, search: ' ADMIN@ ' }, 1)), [3]);
});

test('multiple selections match any option in a group, with both groups applied together', () => {
  const filters = { search: '', statuses: ['active', 'suspended'], roles: ['ROLE_회원'] };
  assert.deepEqual(ids(getAccountListPage(accounts, filters, 1)), [1, 2]);
  assert.deepEqual(
    ids(getAccountListPage(accounts, { ...filters, statuses: ['active'], roles: ['ROLE_회원', 'ROLE_관리자'] }, 1)),
    [1, 3],
  );
  assert.deepEqual(ids(getAccountListPage(accounts, { ...filters, search: 'bob' }, 1)), [2]);
});

test('pagination slices filtered results and clamps the page when results shrink', () => {
  const manyAccounts = Array.from({ length: 23 }, (_, index) => ({ ...accounts[0], memberId: index + 1 }));
  const lastPage = getAccountListPage(manyAccounts, emptyFilters, 3);
  assert.equal(lastPage.totalPages, 3);
  assert.deepEqual(ids(lastPage), [21, 22, 23]);

  const reducedPage = getAccountListPage(accounts, { ...emptyFilters, statuses: ['suspended'] }, 3);
  assert.equal(reducedPage.currentPage, 1);
  assert.deepEqual(ids(reducedPage), [2, 4]);
  assert.equal(getAccountListPage(manyAccounts, emptyFilters, 0).currentPage, 1);
});

test('empty data and no matching results retain one empty page', () => {
  for (const result of [
    getAccountListPage([], emptyFilters, 1),
    getAccountListPage(accounts, { ...emptyFilters, search: 'missing' }, 3),
  ]) {
    assert.equal(result.totalPages, 1);
    assert.equal(result.currentPage, 1);
    assert.deepEqual(ids(result), []);
  }
});
