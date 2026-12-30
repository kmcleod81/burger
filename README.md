# Eat Da Burger!

Name a burger, add it to the menu, then devour it bite by bite.

**Live site:** https://burger-mu-teal.vercel.app

![Eat Da Burger, with burgers on the menu and one already devoured](./docs/screenshot.jpg)

I first built this app in 2020, including the small ORM behind it. In December 2026 I came back to it to modernize the code and give it a new look.

## Features

- Add your own burgers to the menu
- Click **Devour me!** to eat a burger and move it to your devoured list
- Get your own private menu, which is cleared after about 30 days
- Start over at any time with the three original burgers

## What changed in 2026

- **Design:** a new responsive layout, with bites cut out of the burger using CSS masks
- **Code:** async/await throughout, and plain JavaScript in place of jQuery
- **Security:** a separate menu for each visitor, checks on what people type, and current packages
- **Reliability:** pooled database connections, error handling, and a table that creates itself

## Built with

- Node.js and Express
- Handlebars
- MySQL, with a small hand-written ORM
- HTML, CSS and JavaScript

## How it's organized

| Folder | What it does |
|---|---|
| `controllers` | Handles page and API requests |
| `models` | Defines what you can do with a burger |
| `config` | Connects to the database and holds the ORM |
| `views` | Handlebars page templates |
| `public` | Styles, browser code and the burger picture |

## Run it locally

You need Node.js 20.19 or newer (below 25) and a MySQL server.

1. Install the packages: `npm install`
2. Create an empty database: `CREATE DATABASE burgers_db;`
3. Copy `.env.example` to `.env` and fill in your database details
4. Start the app with `npm start`, then open http://localhost:8080

## Author

**Karla McLeod** - [kmcleod81](https://github.com/kmcleod81)
