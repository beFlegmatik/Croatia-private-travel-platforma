// The same fragments appear in the breadcrumbs of each article.
(() => {
  const toolbar = document.querySelector('.journal-filters');
  const buttons = Array.from(toolbar.querySelectorAll('[aria-pressed]'));
  const topics = buttons.map(button => ({value:button.id,label:button.textContent}));
  const picker = toolbar.querySelector('.topic-picker');
  const grid = document.getElementById('stories');
  const stories = Array.from(grid.querySelectorAll('.journal-card'));
  const all = topics[0].value;
  let current;

  function displayTopic() {
    const topic = topics.find(item => item.value === location.hash.slice(1)) || topics[0];
    current = topic.value;
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.id === current));
    picker.querySelector('span').textContent = topic.label;
    grid.classList.toggle('filtered',current !== all);
    let count = 0;
    for (const story of stories) {
      story.hidden = current !== all && story.dataset.topic !== current;
      if (!story.hidden) count++;
    }
    toolbar.querySelector('.story-count span').textContent = count;
  }

  function chooseTopic(value) {
    if (value === current) return;
    const url = new URL(location.href);
    url.hash = value === all ? '' : value;
    history.pushState(null,'',url);
    displayTopic();
  }

  for (const button of buttons) button.onclick = () => chooseTopic(button.id);
  picker.onclick = () => showChoices(picker,'Browse by topic',topics,current,chooseTopic);
  window.addEventListener('hashchange',displayTopic);
  displayTopic();
  toolbar.hidden = false;
})();
