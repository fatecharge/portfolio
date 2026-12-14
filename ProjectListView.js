/**
 * 화면에 그리는 일만 담당한다.
 * 어떤 프로젝트를 보여줄지는 모르고, 받은 것을 그대로 표시한다.
 */
export class ProjectListView {
  #els;

  constructor(els) {
    this.#els = els;
  }

  renderTags(allTags, selectedTags) {
    const buttons = allTags.map((tag) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tag-chip';
      btn.dataset.tag = tag;
      btn.textContent = tag;
      btn.setAttribute('aria-pressed', String(selectedTags.includes(tag)));
      return btn;
    });
    this.#els.tagList.replaceChildren(...buttons);
  }

  renderProjects(projects) {
    this.#els.list.replaceChildren(...projects.map((p) => this.#card(p)));
    this.#els.empty.hidden = projects.length > 0;
    this.#els.count.textContent = `${projects.length} project(s)`;
  }

  showError(message) {
    this.#els.error.textContent = message;
  }

  clearError() {
    this.#els.error.textContent = '';
  }

  #card(project) {
    const li = document.createElement('li');
    li.className = 'project-card';

    const title = document.createElement('h3');
    title.textContent = project.title;

    const period = document.createElement('p');
    period.className = 'project-period';
    period.textContent = project.period;

    const desc = document.createElement('p');
    desc.textContent = project.description;

    const tags = document.createElement('p');
    tags.className = 'project-tags';
    tags.textContent = project.tags.map((t) => `#${t}`).join(' ');

    li.append(title, period, desc, tags);
    return li;
  }
}
