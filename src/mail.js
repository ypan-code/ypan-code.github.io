// The address is put together only when someone presses it, so that crawlers do not find it in the page
document.querySelectorAll('.mail').forEach(a => a.onclick = e => { e.preventDefault(); location.href = 'mai' + 'lto:' + ['yijiepan', ['usc', 'edu'].join('.')].join(String.fromCharCode(64)); });
