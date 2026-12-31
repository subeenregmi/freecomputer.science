<h1 align="center">freecomputer.science</h1>

<p align="center">
	A hand-picked list of the best free books, courses, papers and tools<br>
	for learning computer science.
</p>

<p align="center">
	<a href="https://freecomputer.science"><b>Open the site</b></a>
	&nbsp;·&nbsp;
	<a href="#add-to-the-list"><b>Add to the list</b></a>
	&nbsp;·&nbsp;
	<a href="CONTRIBUTING.md"><b>Contributing guide</b></a>
</p>

<a href="https://freecomputer.science">
	<img src="docs/home.webp" alt="The home page. The title is drawn with small characters, and some of its letters have just been blown apart.">
</a>

## What is on it

| Part            | Topics                                         |
| --------------- | ---------------------------------------------- |
| **Foundations** | maths, theory, algorithms                      |
| **Machines**    | hardware, systems, networks                    |
| **Software**    | programming, compilers, databases, engineering |
| **Frontiers**   | security, graphics, ai                         |

Every topic has a small program to play with, links that explain it, its main ideas, a few picks for the month, and the full list. Press `/` to search all of it. Open a link and it is ticked off for you.

<img src="docs/pages.webp" alt="Four pages of the site: a topic with a program to play with, the picks of the month, a list with ticks, and the page of an author.">

## Add to the list

The whole site is made from [`list.yaml`](list.yaml). Find the topic, add a few lines, and open a pull request:

```yaml
- title: Nand to Tetris
  url: https://www.nand2tetris.org/
  by: Noam Nisan and Shimon Schocken
  kind: course
  note: You build a computer from one kind of logic gate, then write the software that runs on it.
```

You can do it in the browser: [edit the list on GitHub](https://github.com/subeenregmi/freecomputer.science/edit/main/list.yaml). If you would rather not touch any files, [suggest it in an issue](https://github.com/subeenregmi/freecomputer.science/issues/new?template=suggest.yml).

The [contributing guide](CONTRIBUTING.md) shows how to add people, monthly picks, animations and new topics.

## Run it yourself

You need [Node](https://nodejs.org) 26 or later.

```sh
npm install
npm run dev
```

Then open <http://localhost:5173>.

| Command                | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Starts the site and reloads it when you save a file |
| `npm run check`        | Checks the formatting, the lint rules and the types |
| `npm run format`       | Fixes the formatting for you                        |
| `npm test`             | Tests the list and the search                       |
| `npm run build`        | Builds the static site into `build/client`          |
| `npm run test:browser` | Tests the built site in Chrome                      |

With Docker, `make up` builds the site and serves it on <http://localhost:8080>.

## How it works

The build turns `list.yaml` and `people.yaml` into plain HTML pages, so the list works without JavaScript. The pages use [React Router](https://reactrouter.com) and [Tailwind](https://tailwindcss.com). The moving text is one WebGL canvas that sits behind the page and draws every character itself, so there are no videos or images.

[Where things are](CONTRIBUTING.md#where-things-are) explains the folders.

## Credits

Every entry links to work by someone else, and all credit goes to them. The animated teachers come from free stock clips, listed in [CREDITS.md](CREDITS.md). The code has the [MIT licence](LICENSE).
