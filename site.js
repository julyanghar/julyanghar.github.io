const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
const sections = [...nav.querySelectorAll('a')].map(link => document.querySelector(link.hash));

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

function highlightSection() {
  const nearEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
  const active = nearEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= 115);
  [...nav.children].forEach((link, i) => {
    if (i === Math.max(active, 0)) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, {passive: true});
window.addEventListener('resize', highlightSection);
highlightSection();

const moreNews = document.querySelector('#more-news');
const olderNews = document.querySelector('#older-news');
moreNews.addEventListener('click', () => {
  olderNews.hidden = !olderNews.hidden;
  moreNews.setAttribute('aria-expanded', !olderNews.hidden);
  moreNews.querySelector('span').textContent = olderNews.hidden ? 'Show all' : 'Show less';
});

const works = {
  agents: {heading: 'One summary, many uses', key: 'yang2027once'},
  tosc: {heading: 'From a laptop to a book', key: 'yang2027faithful'},
  moco: {heading: 'How MoCo splits a token budget', key: 'guo2027moco'},
  eagle: {heading: 'Which computations affect the loss?'}
};

function citation(article) {
  const work = works[article.id];
  const title = article.querySelector('h3').textContent;
  const authors = article.querySelector('.authors').textContent.split(', ').join(' and ');
  const [venue, year] = article.querySelector('.venue').textContent.split(' ');
  const conference = {
    AAAI: 'Proceedings of the AAAI Conference on Artificial Intelligence',
    ICLR: 'International Conference on Learning Representations'
  }[venue] || venue;
  const fields = [
    '  title = {{' + title + '}}',
    '  author = {' + authors + '}',
    '  booktitle = {' + conference + '}',
    '  year = {' + year + '}',
    '  url = {' + article.querySelector('h3 a').href + '}'
  ];
  return '@inproceedings{' + work.key + ',\n' + fields.join(',\n') + '\n}';
}

const dialog = document.querySelector('dialog');
const dialogTitle = document.querySelector('#dialog-title');
const details = document.querySelector('#details');
const copy = document.querySelector('#copy');
const statusText = dialog.querySelector('[role=status]');
document.querySelectorAll('[data-cite], [data-view]').forEach(button => {
  button.setAttribute('aria-haspopup', 'dialog');
  button.addEventListener('click', () => {
    const article = button.closest('article');
    details.replaceChildren();
    statusText.textContent = '';
    copy.parentElement.hidden = !button.dataset.cite;
    if (button.dataset.cite) {
      dialogTitle.textContent = 'BibTeX';
      const pre = document.createElement('pre');
      pre.textContent = citation(article);
      details.append(pre);
    } else {
      dialogTitle.textContent = works[article.id].heading;
      const figure = document.createElement('div');
      figure.className = button.className;
      const graphic = button.firstElementChild.cloneNode(true);
      graphic.querySelectorAll('[id]').forEach(node => {
        const id = node.id;
        node.id = 'zoom-' + id;
        graphic.querySelectorAll('[href="#' + id + '"]').forEach(use => use.setAttribute('href', '#' + node.id));
        graphic.querySelectorAll('[marker-end="url(#' + id + ')"]').forEach(line => line.setAttribute('marker-end', 'url(#' + node.id + ')'));
      });
      figure.append(graphic);
      const text = document.createElement('p');
      text.textContent = article.querySelector('template').content.textContent;
      details.append(figure, text);
    }
    dialog.showModal();
  });
});
document.querySelector('#dismiss').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
copy.addEventListener('click', async () => {
  const pre = details.querySelector('pre');
  try {
    await navigator.clipboard.writeText(pre.textContent);
    statusText.textContent = 'Copied';
  } catch {
    window.getSelection().selectAllChildren(pre);
    statusText.textContent = 'Selected. Use your device’s Copy command.';
  }
});
