import { Project, ValidationError } from './Project.js';

/**
 * 원본 프로젝트 목록을 관리한다.
 * 외부에는 항상 복사본만 내주기 때문에, 검색이나 정렬이 원본을 바꾸지 못한다.
 */
export class ProjectCollection {
  #items = [];

  constructor(projects = []) {
    projects.forEach((p) => this.add(p));
  }

  get size() { return this.#items.length; }

  add(project) {
    if (!(project instanceof Project)) {
      throw new ValidationError('Only Project objects can be added.');
    }
    const key = project.title.toLowerCase();
    if (this.#items.some((p) => p.title.toLowerCase() === key)) {
      throw new ValidationError(`A project titled "${project.title}" already exists.`);
    }
    this.#items.push(project);
  }

  all() {
    return [...this.#items];
  }

  allTags() {
    return [...new Set(this.#items.flatMap((p) => p.tags))].sort();
  }

  search(condition) {
    return this.#items
      .filter((p) => condition.matches(p))
      .sort((a, b) => condition.compare(a, b));
  }
}
