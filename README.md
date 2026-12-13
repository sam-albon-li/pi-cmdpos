# pi-cmdpos

Command-position matcher for pi guard extensions. `maskData` blanks quoted
strings and heredoc bodies; `findCommands` then reports only commands that
would actually execute. Guards use it to avoid reacting to command words that
appear as data (grep patterns, echo strings, heredoc bodies).

## Use

```ts
import { maskData, findCommands } from "pi-cmdpos";
const hits = findCommands(maskData(command), "git");
```

Node resolution walks up from the importing file. For pi extensions under
`~/.pi/agent/`, clone this repo there once — pi installs no package
dependencies itself:

```
git clone git@github.com:sam-albon-li/pi-cmdpos.git ~/.pi/agent/node_modules/pi-cmdpos
```

## Tests

`npm test` (node >= 22.19, type stripping).

## Users

- `pi-guard-git-skill-load` (same owner) — blocks prose writes before a skill loads
- `~/.pi/agent/extensions/gh-pr-edit-workaround.ts` (personal)

## Layout

`index.ts` is the source; `index.js` is the committed compiled entry — node
refuses TypeScript inside `node_modules`, so consumers (pi and npm) load the
`.js`. Run `npm run build` after editing the source, before committing.
