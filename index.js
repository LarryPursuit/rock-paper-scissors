#!/usr/bin/env node

/**
 * CLI entry point.
 *
 * Running `rps` with no arguments opens the interactive menu. Subcommands
 * (`play`, `stats`, `reset`) are there for anyone who would rather skip the
 * menu and go straight to what they want.
 */

import { Command } from 'commander';
import { select, confirm } from '@inquirer/prompts';
import chalk from 'chalk';

import { CHOICES, CHOICE_EMOJI, playRound, normalizeChoice } from './gameLogic.js';
import { getStats, setStats, recordResult, resetStats } from './state.js';
import {
  showBanner,
  showRoundResult,
  showStats,
  showGoodbye,
  showInfo,
  showError,
} from './ui.js';

const BACK = 'back';

/** Plays one round, updates the scoreboard, and prints the result. */
const takeTurn = (playerChoice) => {
  const round = playRound(playerChoice);
  setStats(recordResult(getStats(), round.result));
  showRoundResult(round);
  return round;
};

/** Asks for a move and keeps playing rounds until the player backs out. */
const runGame = async () => {
  let playing = true;

  while (playing) {
    const choice = await select({
      message: 'Pick your move:',
      choices: [
        ...CHOICES.map((name) => ({
          name: `${CHOICE_EMOJI[name]}  ${name[0].toUpperCase()}${name.slice(1)}`,
          value: name,
        })),
        { name: '↩  Back to main menu', value: BACK },
      ],
    });

    if (choice === BACK) {
      playing = false;
      break;
    }

    takeTurn(choice);

    playing = await confirm({ message: 'Play another round?', default: true });
  }
};

/** Confirms first — resetting is not something to do by accident. */
const runReset = async () => {
  const stats = getStats();

  if (stats.roundsPlayed === 0) {
    showInfo('Statistics are already empty — nothing to reset.');
    return;
  }

  const rounds = `${stats.roundsPlayed} round${stats.roundsPlayed === 1 ? '' : 's'}`;

  const sure = await confirm({
    message: `Reset all statistics (${rounds})? This cannot be undone.`,
    default: false,
  });

  if (!sure) {
    showInfo('Reset cancelled — your statistics are untouched.');
    return;
  }

  resetStats();
  showInfo('Statistics reset. Back to zero!');
};

const MENU_ACTIONS = Object.freeze({
  play: runGame,
  stats: async () => showStats(getStats()),
  reset: runReset,
});

/** The main menu loop — runs until the player quits. */
const runMenu = async () => {
  showBanner();

  for (;;) {
    const action = await select({
      message: 'What would you like to do?',
      choices: [
        { name: '🎮  Start a game', value: 'play' },
        { name: '📊  View statistics', value: 'stats' },
        { name: '🔄  Reset statistics', value: 'reset' },
        { name: '🚪  Quit', value: 'quit' },
      ],
    });

    if (action === 'quit') {
      showGoodbye(getStats());
      return;
    }

    await MENU_ACTIONS[action]();
  }
};

// --- Command definitions -------------------------------------------------

const program = new Command();

program
  .name('rps')
  .description('Play Rock-Paper-Scissors against the computer in your terminal')
  .version('1.0.0')
  .action(runMenu);

program
  .command('play')
  .description('play rounds without going through the menu')
  .argument('[choice]', `your move: ${CHOICES.join(', ')}`)
  .action(async (choice) => {
    if (!choice) {
      await runGame();
      showStats(getStats());
      return;
    }

    takeTurn(normalizeChoice(choice));
    showStats(getStats());
  });

// Note: statistics live in memory for the length of one run, so `stats` and
// `reset` are menu actions rather than standalone commands — a separate
// `rps stats` process would always start from zero.

// --- Run -----------------------------------------------------------------

try {
  await program.parseAsync(process.argv);
} catch (error) {
  // Ctrl+C / Esc inside a prompt throws instead of resolving.
  if (error?.name === 'ExitPromptError') {
    console.log(chalk.dim('\n  Interrupted — see you next time.\n'));
    process.exit(0);
  }

  showError(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
