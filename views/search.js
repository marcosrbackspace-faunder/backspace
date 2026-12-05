const { esc, page, avatar } = require('./layout');

function searchPage(user, q, results) {
  const list = results.map(u => `
    <li class="search-hit">
      ${avatar(u, 44)}
      <span class="search-hit-main">
        <a href="/u/${esc(u.username)}"><strong>${esc(u.display_name || u.username)}</strong></a>
        <span class="muted">@${esc(u.username)}</span>
      </span>
      <a class="btn-link" href="/u/${esc(u.username)}">View page</a>
    </li>`).join('');

  const body = `
  <section class="search">
    <h1>Search members</h1>
    <form class="search-form" method="get" action="/search">
      <input name="q" value="${esc(q)}" placeholder="Username or display name" autocomplete="off">
      <button type="submit">Search</button>
    </form>
    ${q
      ? (results.length
          ? `<ul class="search-results">${list}</ul>`
          : `<p class="muted">Nobody matches "${esc(q)}" yet.</p>`)
      : '<p class="muted">Find people by username or display name, then jump to their page.</p>'}
  </section>`;

  return page({ user, title: 'Search', body, active: 'search' });
}

module.exports = { searchPage };
