/**
 * Terminal presentation: every piece of colour-coded output lives here so the
 * game logic and the menu flow stay free of formatting details.
 */

import chalk from 'chalk';
import { CHOICE_EMOJI, describeRound } from './gameLogic.js';
import { winRate } from './state.js';

const RESULT_STYLE = Object.freeze({
  win: { label: 'YOU WIN', paint: chalk.bold.green },
  lose: { label: 'YOU LOSE', paint: chalk.bold.red },
  tie: { label: "IT'S A TIE", paint: chalk.bold.yellow },
});

const label = (choice) => `${CHOICE_EMOJI[choice]}  ${choice}`;

export const showBanner = () => {
  console.log();
  console.log(chalk.bold.cyan('  ✊ ✋ ✌️  ROCK · PAPER · SCISSORS  ✌️ ✋ ✊'));
  console.log(chalk.dim('  A command-line game. Beat the computer.'));
  console.log();
};

/** Prints the two moves and the outcome of a single round. */
export const showRoundResult = (round) => {
  const { label: text, paint } = RESULT_STYLE[round.result];

  console.log();
  console.log(`  You played:      ${chalk.cyan(label(round.playerChoice))}`);
  console.log(`  Computer played: ${chalk.magenta(label(round.computerChoice))}`);
  console.log();
  console.log(`  ${paint(text)} ${chalk.dim(`— ${describeRound(round)}`)}`);
  console.log();
};

/** Prints the full scoreboard. */
export const showStats = (stats) => {
  console.log();
  console.log(chalk.bold.underline('  Game Statistics'));
  console.log();

  if (stats.roundsPlayed === 0) {
    console.log(chalk.dim('  No rounds played yet. Start a game to build up some stats!'));
    console.log();
    return;
  }

  console.log(`  Rounds played: ${chalk.bold(stats.roundsPlayed)}`);
  console.log(`  ${chalk.green('Wins:')}         ${chalk.bold(stats.wins)}`);
  console.log(`  ${chalk.red('Losses:')}       ${chalk.bold(stats.losses)}`);
  console.log(`  ${chalk.yellow('Ties:')}         ${chalk.bold(stats.ties)}`);
  console.log(`  Win rate:      ${chalk.bold(`${winRate(stats)}%`)}`);
  console.log();
};

export const showGoodbye = (stats) => {
  console.log();
  console.log(
    chalk.bold.cyan('  Thanks for playing!') +
      chalk.dim(
        ` Final score — ${stats.wins}W / ${stats.losses}L / ${stats.ties}T`
      )
  );
  console.log();
};

export const showInfo = (message) => console.log(chalk.cyan(`  ${message}`));

export const showError = (message) => console.error(chalk.bold.red(`  Error: ${message}`));
