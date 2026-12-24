# Knowledge map

A map of what humans know: 12 areas, 93 subjects, 3,919 topics and 80,915 concepts, all in one drawing you can zoom into. In English and Italian.

**[Open the map](https://knowledge-map.davidebergamin.workers.dev/en/)** · [Apri la mappa in italiano](https://knowledge-map.davidebergamin.workers.dev/)

[![The whole map: human knowledge in the centre, 12 coloured areas around it](docs/map.webp)](https://knowledge-map.davidebergamin.workers.dev/en/)

## What you can do

- **See what a subject contains.** Click a name and it moves to the centre, with everything inside it spread around.
- **See what to learn first.** 33 subjects also have a "From basics to advanced" view, where each topic is linked to the ones you need before it. Subjects without a required order, such as history or literature, don't have one.
- **Read about anything.** Rest on a name for a short preview from Wikipedia. Click a concept to open its article.
- **Change the drawing.** The same map comes in four forms: radial, fibres, atlas and metro.
- **See how subjects connect.** The [graph](https://knowledge-map.davidebergamin.workers.dev/en/?view=graph), also in [3D](https://knowledge-map.davidebergamin.workers.dev/en/?view=graph-3d), links subjects that share ideas and names those ideas. Compare any two subjects, such as [economics and mathematics](https://knowledge-map.davidebergamin.workers.dev/en/?view=graph#/economics+mathematics), or see the [ideas that return across fields](https://knowledge-map.davidebergamin.workers.dev/en/?view=graph#shared-ideas).

| Atlas | Metro | Fibres |
|---|---|---|
| [![Atlas view of the whole map](docs/atlas.webp)](https://knowledge-map.davidebergamin.workers.dev/en/?view=atlas) | [![Metro view of mathematics](docs/metro.webp)](https://knowledge-map.davidebergamin.workers.dev/en/mathematics/?view=metro) | [![Fibres view of mathematics](docs/fibres.webp)](https://knowledge-map.davidebergamin.workers.dev/en/mathematics/?view=fibres) |

## How complete it is

The map is checked against 32,495 of Wikipedia's [level 5 vital articles](https://en.wikipedia.org/wiki/Wikipedia:Vital_articles/Level/5), leaving out biographies, cities and countries. 96.3% are on the map. Each of the others is listed in [`data/excluded.tsv`](data/excluded.tsv) with the reason it was left out.

To check it yourself: `node tools/coverage.mjs`

## Run it

You need Node 24.

```bash
npm install
npm run dev
```

The site is static, built with [Astro](https://astro.build), with no UI framework.

## Correct or add something

The map is made of plain text files, written in English:

| Path | What it holds |
|---|---|
| [`map/`](map) | Areas, subjects and topics |
| [`map/topics/`](map/topics) | The concepts inside each topic |
| [`map/paths/`](map/paths) | What each topic requires |
| [`data/names/`](data/names) | Italian names and Wikipedia articles |

```md
## Mathematics
Algebra: Equations, Polynomials, Linear algebra
```

A name that contains a comma goes in double quotes. After adding names, `node tools/names.mjs` finds their Italian names and Wikipedia articles.

`npm run build` checks the files and stops at the first mistake, with file and line. If you find a wrong name, a missing topic or a wrong link, [open an issue](https://github.com/davidebergamin/knowledge-map/issues), in English or Italian.

## Licence

- **Code:** [MIT](LICENSE).
- **Map contents** (`map/` and `data/`, except the icons): [CC BY-SA 4.0](LICENSE-CONTENT). You can reuse and change them if you credit "Knowledge map" with a link to this repository and share your version under the same licence. The list of essential articles and the article titles come from [Wikipedia](https://www.wikipedia.org), also under CC BY-SA 4.0.
- **Icons:** [Phosphor](https://phosphoricons.com), [MIT](data/icons.LICENSE).
- **Typeface:** [Gabarito](https://github.com/naipefoundry/gabarito), SIL Open Font License 1.1.

Previews are loaded from Wikipedia when you ask for them and are not part of this repository. Their texts and images keep their own licences.
