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
const { getMemberListParams, INITIAL_ACCOUNT_FILTERS } = accountModule.exports;

test('empty filters omit optional parameters and start on the first API page', () => {
  const params = getMemberListParams(INITIAL_ACCOUNT_FILTERS, 1);
  assert.deepEqual({ ...params }, { keyword: undefined, roleType: undefined, status: undefined, page: 0, size: 20 });
});

test('search, role and status compose on the requested API page', () => {
  const role = accountModule.exports.BASE_ROLE_OPTIONS[0].value;
  const params = getMemberListParams({ search: ' Alice ', role, status: 'ACTIVE' }, 3);
  assert.deepEqual({ ...params }, { keyword: 'Alice', roleType: role, status: 'ACTIVE', page: 2, size: 20 });
});

test('withdrawn member searches always omit the role filter', () => {
  const params = getMemberListParams({ search: ' Alice ', role: 'ROLE_학생', status: 'WITHDRAWN' }, 1);
  assert.deepEqual({ ...params }, { keyword: 'Alice', roleType: undefined, status: 'WITHDRAWN', page: 0, size: 20 });
});

test('blank searches and pages below one normalize to the initial request', () => {
  const params = getMemberListParams({ ...INITIAL_ACCOUNT_FILTERS, search: '   ' }, 0);
  assert.deepEqual(params, getMemberListParams(INITIAL_ACCOUNT_FILTERS, 1));
});
