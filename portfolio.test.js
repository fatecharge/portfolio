import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Project, ValidationError } from '../js/Project.js';
import { ProjectCollection } from '../js/ProjectCollection.js';
import { FilterCondition } from '../js/FilterCondition.js';

const sample = () => [
  new Project({ title: 'Alpha', start: '2026-01', end: '2026-03', tags: ['html', 'css'] }),
  new Project({ title: 'Beta', start: '2026-05', tags: ['javascript', 'oop'] }),
  new Project({ title: 'Gamma', start: '2026-04', end: '2026-04', tags: ['html', 'form'] }),
];

test('정상: 태그를 선택하면 해당 태그를 가진 프로젝트만 남는다', () => {
  const col = new ProjectCollection(sample());
  const cond = new FilterCondition();
  cond.toggleTag('html');
  assert.deepEqual(col.search(cond).map((p) => p.title), ['Gamma', 'Alpha']);
});

test('정상: 검색어와 태그를 함께 쓰면 두 조건을 모두 만족하는 것만 남는다', () => {
  const col = new ProjectCollection(sample());
  const cond = new FilterCondition();
  cond.toggleTag('html');
  cond.setQuery('gam');
  assert.deepEqual(col.search(cond).map((p) => p.title), ['Gamma']);
});

test('정상: 정렬을 oldest로 바꾸면 오래된 순서로 나온다', () => {
  const col = new ProjectCollection(sample());
  const cond = new FilterCondition();
  cond.setSort('oldest');
  assert.deepEqual(col.search(cond).map((p) => p.title), ['Alpha', 'Gamma', 'Beta']);
});

test('예외: 제목이 비어 있으면 Project 생성이 거부된다', () => {
  assert.throws(() => new Project({ title: '   ', start: '2026-01' }), ValidationError);
});

test('예외: 종료 월이 시작 월보다 빠르면 거부된다', () => {
  assert.throws(
    () => new Project({ title: 'X', start: '2026-05', end: '2026-04' }),
    ValidationError,
  );
});

test('예외: 날짜 형식이 잘못되면 거부된다', () => {
  assert.throws(() => new Project({ title: 'X', start: '2026/05' }), ValidationError);
});

test('예외: 중복 제목은 거부되고 기존 목록은 그대로 유지된다', () => {
  const col = new ProjectCollection(sample());
  const before = col.all().map((p) => p.title);
  assert.throws(
    () => col.add(new Project({ title: 'alpha', start: '2026-06' })),
    ValidationError,
  );
  assert.deepEqual(col.all().map((p) => p.title), before);
});

test('예외: 검색 결과가 없으면 빈 배열을 돌려준다', () => {
  const col = new ProjectCollection(sample());
  const cond = new FilterCondition();
  cond.setQuery('no-such-project');
  assert.deepEqual(col.search(cond), []);
});

test('예외: 빈 컬렉션도 오류 없이 처리한다', () => {
  const col = new ProjectCollection();
  assert.deepEqual(col.search(new FilterCondition()), []);
  assert.deepEqual(col.allTags(), []);
});

test('상태 유지: 필터를 걸었다가 해제하면 원본 목록이 그대로 복원된다', () => {
  const col = new ProjectCollection(sample());
  const cond = new FilterCondition();
  const original = col.search(cond).map((p) => p.title);
  cond.toggleTag('javascript');
  cond.setQuery('beta');
  assert.equal(col.search(cond).length, 1);
  cond.clear();
  assert.deepEqual(col.search(cond).map((p) => p.title), original);
  assert.equal(col.size, 3);
});

test('상태 유지: all()이 돌려준 배열을 바꿔도 원본은 바뀌지 않는다', () => {
  const col = new ProjectCollection(sample());
  const copy = col.all();
  copy.pop();
  assert.equal(col.size, 3);
});

test('상태 유지: Project.tags를 바꿔도 프로젝트 내부 태그는 바뀌지 않는다', () => {
  const p = new Project({ title: 'X', start: '2026-01', tags: ['html'] });
  p.tags.push('hacked');
  assert.deepEqual(p.tags, ['html']);
});

test('확장: 새 프로젝트를 추가하면 태그 목록과 필터에 바로 반영된다', () => {
  const col = new ProjectCollection(sample());
  col.add(new Project({ title: 'Delta', start: '2026-07', tags: ['python'] }));
  assert.ok(col.allTags().includes('python'));
  const cond = new FilterCondition();
  cond.toggleTag('python');
  assert.deepEqual(col.search(cond).map((p) => p.title), ['Delta']);
});
