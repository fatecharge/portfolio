export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * 프로젝트 한 건을 나타낸다.
 * 생성 시점에 모든 규칙을 검사하므로, 존재하는 Project는 항상 유효하다.
 */
export class Project {
  #title;
  #start;
  #end;
  #description;
  #tags;

  constructor({ title, start, end = null, description = '', tags = [] }) {
    const cleanTitle = String(title ?? '').trim();
    if (!cleanTitle) {
      throw new ValidationError('Project title must not be empty.');
    }
    if (!MONTH.test(start ?? '')) {
      throw new ValidationError('Start month must be in YYYY-MM format.');
    }
    const cleanEnd = end ? end : null;
    if (cleanEnd !== null) {
      if (!MONTH.test(cleanEnd)) {
        throw new ValidationError('End month must be in YYYY-MM format.');
      }
      if (cleanEnd < start) {
        throw new ValidationError('End month must not be earlier than start month.');
      }
    }

    this.#title = cleanTitle;
    this.#start = start;
    this.#end = cleanEnd;
    this.#description = String(description ?? '').trim();
    this.#tags = [...new Set(
      tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
    )];
  }

  get title() { return this.#title; }
  get start() { return this.#start; }
  get end() { return this.#end; }
  get description() { return this.#description; }
  get tags() { return [...this.#tags]; }
  get isOngoing() { return this.#end === null; }

  get period() {
    return `${this.#start} ~ ${this.#end ?? 'Present'}`;
  }

  hasTag(tag) {
    return this.#tags.includes(String(tag).trim().toLowerCase());
  }

  matchesQuery(query) {
    const q = String(query ?? '').trim().toLowerCase();
    if (!q) return true;
    const haystack = [this.#title, this.#description, ...this.#tags].join(' ').toLowerCase();
    return haystack.includes(q);
  }
}
