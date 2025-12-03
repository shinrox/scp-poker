const msg = 'hello world';

const p = document.createElement('p');
p.textContent = msg;

const main = document.querySelector('#game-area');

main.appendChild(p);
