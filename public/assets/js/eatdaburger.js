const $ = (selector) => document.querySelector(selector);
const menu = $("#menu");
const devoured = $("#devoured");
const message = $("#message");
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

const say = (text, isError = false) => {
  message.textContent = text;
  message.classList.toggle("error", isError);
};

const send = async (method, path, body) => {
  const res = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
};

const problem = (err) =>
  err instanceof TypeError ? "Can't reach the kitchen. Check your connection and try again." : err.message;

const fromTemplate = (id, name) => {
  const item = $(id).content.firstElementChild.cloneNode(true);
  item.querySelector(".burger-name").textContent = name;
  return item;
};

$("#add-burger").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = $("#burgerName");
  const button = event.target.querySelector("button");
  button.disabled = true;
  try {
    const burger = await send("POST", "/api/burgers", { name: input.value });
    const ticket = fromTemplate("#burger-template", burger.name);
    ticket.dataset.id = burger.id;
    ticket.classList.add("fresh");
    menu.prepend(ticket);
    input.value = "";
    say(`${burger.name} is on the menu.`);
  } catch (err) {
    say(problem(err), true);
    input.focus();
  }
  button.disabled = false;
});

menu.addEventListener("click", async (event) => {
  const button = event.target.closest(".devour");
  if (!button) return;
  const ticket = button.closest(".ticket");
  const picture = ticket.querySelector(".burger");
  const name = ticket.querySelector(".burger-name").textContent;
  button.disabled = true;
  button.textContent = "Nom nom...";

  const saved = send("PUT", `/api/burgers/${ticket.dataset.id}`).then(() => null, (err) => err);
  for (const bite of [1, 2, 3]) {
    picture.classList.add(`bite-${bite}`);
    await wait(320);
  }
  const err = await saved;
  if (err) {
    picture.classList.remove("bite-1", "bite-2", "bite-3");
    button.disabled = false;
    button.textContent = "Devour me!";
    say(problem(err), true);
    return;
  }

  // Keep keyboard users in place when the button they pressed goes away.
  const next = ticket.nextElementSibling || ticket.previousElementSibling;
  const hadFocus = ticket.contains(document.activeElement) || document.activeElement === document.body;
  ticket.remove();
  if (hadFocus) (next?.querySelector(".devour") || $("#menu-title")).focus({ preventScroll: true });
  devoured.prepend(fromTemplate("#devoured-template", name));
  $("#count").textContent = devoured.children.length;
  say(`You devoured ${name}.`);
});

$("#start-over").addEventListener("click", async (event) => {
  event.target.disabled = true;
  try {
    await send("DELETE", "/api/burgers");
    location.reload();
  } catch (err) {
    say(problem(err), true);
    event.target.disabled = false;
  }
});
