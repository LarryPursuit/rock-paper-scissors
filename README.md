# Rock-Paper-Scissors CLI

An interactive Rock-Paper-Scissors game that runs entirely in the terminal with
Node.js. Play against the computer, track your record, and reset it when you
want a clean slate.

## Requirements

- Node.js 18 or newer
- A terminal (no browser, no HTML — this is a CLI app)

## Setup

```bash
npm install
```

## Run

```bash
npm start
# or
node index.js
```

That opens the main menu:

```
  ✊ ✋ ✌️  ROCK · PAPER · SCISSORS  ✌️ ✋ ✊
  A command-line game. Beat the computer.

? What would you like to do?
❯ 🎮  Start a game
  📊  View statistics
  🔄  Reset statistics
  🚪  Quit
```

Use the arrow keys to move and `Enter` to select. `Ctrl+C` exits at any point.

### Run it as a command

Make the entry point executable and link it so you can call it by name:

```bash
chmod +x index.js
npm link
rps           # opens the menu
rps --help    # usage
rps play rock # play a single round straight from the shell
```

`npm unlink -g rock-paper-scissors-cli` removes the global link again.

## Project structure

| File            | Responsibility                                                        |
| --------------- | --------------------------------------------------------------------- |
| `index.js`      | CLI entry point — Commander setup and the interactive menu loop        |
| `gameLogic.js`  | The rules: choices, the computer's move, who won, round descriptions   |
| `state.js`      | The scoreboard — wins, losses, ties, and the session store            |
| `ui.js`         | All colour-coded terminal output                                      |

The split keeps each concern testable on its own: `gameLogic.js` and the stats
helpers in `state.js` are pure functions that never read input or print, so a
round can be checked with plain assertions.

## Dependencies

- [`commander`](https://npm.im/commander) — command parsing and `--help` output
- [`@inquirer/prompts`](https://npm.im/@inquirer/prompts) — interactive menus and prompts
- [`chalk`](https://npm.im/chalk) — colour in the terminal

## Notes

Statistics are kept in memory for the length of one run, so quitting starts you
over at 0-0-0. To make them stick between runs, write `getStats()` out to a JSON
file in `state.js`'s `setStats` and read it back when the module loads.
