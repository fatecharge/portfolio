import { Project, ValidationError } from './Project.js';

/**
 * 사용자 입력을 받아 Collection, Condition, View에 일을 나눠 맡긴다.
 * 자신은 판단하거나 그리지 않고 흐름만 조율한다.
 */
export class PortfolioController {
  #collection;
  #condition;
  #view;
  #dom;

  constructor({ collection, condition, view, dom }) {
    this.#collection = collection;
    this.#condition = condition;
    this.#view = view;
    this.#dom = dom;
  }

  start() {
    const { search, sort, clear, tagList, form } = this.#dom;

    search.addEventListener('input', () => {
      this.#condition.setQuery(search.value);
      this.refresh();
    });

    sort.addEventListener('change', () => {
      this.#condition.setSort(sort.value);
      this.refresh();
    });

    clear.addEventListener('click', () => {
      this.#condition.clear();
      search.value = '';
      sort.value = this.#condition.sort;
      this.refresh();
    });

    tagList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-tag]');
      if (!btn) return;
      this.#condition.toggleTag(btn.dataset.tag);
      this.refresh();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.#handleAdd(new FormData(form), form);
    });

    this.refresh();
  }

  refresh() {
    this.#view.renderTags(this.#collection.allTags(), this.#condition.selectedTags);
    this.#view.renderProjects(this.#collection.search(this.#condition));
  }

  #handleAdd(data, form) {
    try {
      const project = new Project({
        title: data.get('title'),
        start: data.get('start'),
        end: data.get('end'),
        description: data.get('description'),
        tags: String(data.get('tags') ?? '').split(','),
      });
      this.#collection.add(project);
      this.#view.clearError();
      form.reset();
      this.refresh();
    } catch (err) {
      if (err instanceof ValidationError) {
        this.#view.showError(err.message);
      } else {
        throw err;
      }
    }
  }
}
