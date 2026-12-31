# Contributing

Thank you for helping. Most changes are a few lines in one file.

- [Add an entry](#add-an-entry)
- [Add a person](#add-a-person)
- [Change the picks of the month](#change-the-picks-of-the-month)
- [Change the links beside a demo](#change-the-links-beside-a-demo)
- [Add an animation](#add-an-animation)
- [Add a topic](#add-a-topic)
- [Where things are](#where-things-are)
- [Before you open a pull request](#before-you-open-a-pull-request)

If a file has a mistake in it, the build stops and tells you what to change:

```
list.yaml: entry "Nand to Tetris" in topic "hardware" has no "note". Add it.
```

## Add an entry

An entry belongs on the list when all of these are true:

- It is free, without a trial or an account wall.
- You have used it, and it helped you.
- It teaches something that the list does not already cover better.

Add it to a topic in [`list.yaml`](list.yaml):

| Field   | What to write                                                                               |
| ------- | ------------------------------------------------------------------------------------------- |
| `title` | The name that its author gave it                                                            |
| `url`   | The page where you start                                                                    |
| `by`    | Who made it                                                                                 |
| `kind`  | `article`, `blog`, `book`, `course`, `exercises`, `paper`, `reference`, `tool` or `video`   |
| `note`  | One or two short sentences. Say what you will understand after it, or what makes it special |

## Add a person

A name in `by` becomes a link when that person is in [`people.yaml`](people.yaml). Only `name` is required:

```yaml
- name: "Ken Thompson"
  about: "A computer scientist who designed the first Unix system at Bell Labs."
  site: "https://example.com"
  works:
    - title: "Something else they made"
      url: "https://example.com/work"
```

Write the name in the same way in both files. An entry can name several people.

## Change the picks of the month

Each topic has a list of `picks`. Copy the titles exactly. The first pick is shown large, and on the home page.

A pick is shown with a moving picture. Give its entry one of these:

| Field     | What it shows                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| `visual`  | An animation, by its name in [`visuals/names.ts`](app/field/scenes/visuals/names.ts)                                  |
| `show`    | Your own text or code, such as a drawing made of characters                                                           |
| `teacher` | For a `course`, which teacher stands at the whiteboard. See [`teachers/names.ts`](app/field/scenes/teachers/names.ts) |

## Change the links beside a demo

The `companions` of a topic explain what its demo shows. Copy the titles exactly:

```yaml
companions:
  - label: Why does this work?
    title: "An Interactive Introduction to Fourier Transforms"
```

With `choice`, a link shows only while that option is chosen in the demo, such as `choice: Rust`.

## Add an animation

1. Make a file in `app/field/scenes/visuals`, such as `pulse.ts`:

   ```ts
   import type { Visual } from "../pen.ts";

   export const visual: Visual = ({ wide, tall, ring, sayMiddle }, time) => {
   	const size = 4 + Math.sin(time * 2) * 2;

   	ring(wide / 2, tall / 2, size * 1.7, size, "o", "string");
   	sayMiddle(wide / 2, tall - 2, "a pulse");
   };
   ```

2. Add its name to `names.ts` in the same folder.
3. Use it in an entry: `visual: pulse`.

The pen in [`pen.ts`](app/field/scenes/pen.ts) can draw dots, words, code, lines, boxes and rings. Try to explain the idea, not to decorate it.

## Add a topic

1. Copy a folder in `app/topics`, and name it after the topic. Use `-` for spaces.
2. Change its three files:

   | File          | What it holds                                                              |
   | ------------- | -------------------------------------------------------------------------- |
   | `program.ts`  | The two colours, and the words and the control around the demo             |
   | `demo.ts`     | The program that you can play with. Helpers are in `app/demo/draw.ts`      |
   | `backdrop.ts` | The moving background: one GLSL function that picks a character for a cell |

3. Add the topic to a part in `list.yaml`, with `about`, `also` (other words that people search for), `ideas`, `picks`, `companions` (optional) and `entries`.
4. Add its name to the list in `.github/ISSUE_TEMPLATE/suggest.yml`.

The menu, the pages, the search and the sitemap follow from that.

## Where things are

| Path                 | What is in it                                                        |
| -------------------- | -------------------------------------------------------------------- |
| `list.yaml`          | Every entry, topic and pick                                          |
| `people.yaml`        | The people behind the entries                                        |
| `app/list.server.ts` | Reads both files, and explains mistakes in them                      |
| `app/routes`         | The pages                                                            |
| `app/list`           | Entries, picks, ticks and titles                                     |
| `app/site`           | The menu, the search, the footer and the shortcuts                   |
| `app/topics`         | One folder for each topic                                            |
| `app/demo`           | What the playable programs share: drawing, colours and the pointer   |
| `app/field`          | The canvas behind the page, which turns everything into characters   |
| `tests`              | Tests for the list and the search, and `tests/browser` for the pages |

An element joins the canvas through an attribute: `data-letters` for a title, `data-scene` for an animation, `data-box` for a panel, and `data-quiet` for text that needs a calm background.

## Before you open a pull request

```sh
npm run format
npm run check
npm test
```

If you changed more than the list, build the site and test it in Chrome as well:

```sh
npm run build
npm run test:browser
```

Please keep a pull request to one thing. Two entries for the same topic are one thing. An entry and a fix are two.
