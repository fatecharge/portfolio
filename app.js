import { Project } from './Project.js';
import { ProjectCollection } from './ProjectCollection.js';
import { FilterCondition } from './FilterCondition.js';
import { ProjectListView } from './ProjectListView.js';
import { PortfolioController } from './PortfolioController.js';
import { projectData } from './data/projects.js';

const $ = (id) => document.getElementById(id);

const collection = new ProjectCollection(projectData.map((d) => new Project(d)));
const condition = new FilterCondition();
const view = new ProjectListView({
  list: $('project-list'),
  tagList: $('tag-list'),
  count: $('project-count'),
  empty: $('project-empty'),
  error: $('project-error'),
});

new PortfolioController({
  collection,
  condition,
  view,
  dom: {
    search: $('project-search'),
    sort: $('project-sort'),
    clear: $('project-clear'),
    tagList: $('tag-list'),
    form: $('project-form'),
  },
}).start();
