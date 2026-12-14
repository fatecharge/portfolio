import { ValidationError } from './Project.js';

const SORTS = ['newest', 'oldest'];

/**
 * 사용자가 고른 검색어, 태그, 정렬 조건을 관리한다.
 * 어떤 프로젝트가 조건에 맞는지, 어떤 순서로 보일지 판단하는 책임을 가진다.
 * 프로젝트 목록 자체는 알지 못한다.
 */
export class FilterCondition {
  #tags = new Set();
  #query = '';
  #sort = 'newest';

  get selectedTags() { return [...this.#tags]; }
  get query() { return this.#query; }
  get sort() { return this.#sort; }

  get isActive() {
    return this.#tags.size > 0 || this.#query !== '';
  }

  toggleTag(tag) {
    const t = String(tag).trim().toLowerCase();
    if (!t) return;
    if (this.#tags.has(t)) this.#tags.delete(t);
    else this.#tags.add(t);
  }

  setQuery(query) {
    this.#query = String(query ?? '').trim().toLowerCase();
  }

  setSort(sort) {
    if (!SORTS.includes(sort)) {
      throw new ValidationError(`Unknown sort order: ${sort}`);
    }
    this.#sort = sort;
  }

  clear() {
    this.#tags.clear();
    this.#query = '';
    this.#sort = 'newest';
  }

  /** 선택한 태그를 모두 가진 프로젝트만 통과시킨다(AND). */
  matches(project) {
    for (const tag of this.#tags) {
      if (!project.hasTag(tag)) return false;
    }
    return project.matchesQuery(this.#query);
  }

  compare(a, b) {
    const byStart = this.#sort === 'newest'
      ? b.start.localeCompare(a.start)
      : a.start.localeCompare(b.start);
    return byStart !== 0 ? byStart : a.title.localeCompare(b.title);
  }
}
