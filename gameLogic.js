/**
 * Rock-Paper-Scissors rules. Pure functions only — nothing here reads input,
 * prints output, or touches the session store, which makes the rules easy to
 * reason about (and to test) on their own.
 */

export const CHOICES = Object.freeze(['rock', 'paper', 'scissors']);

/** What each choice defeats. */
const BEATS = Object.freeze({
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
});

/** Emoji shown next to each choice in the terminal. */
export const CHOICE_EMOJI = Object.freeze({
  rock: '🪨',
  paper: '📄',
  scissors: '✂️',
});

export const isValidChoice = (choice) =>
  typeof choice === 'string' && CHOICES.includes(choice.trim().toLowerCase());

/**
 * Cleans up a choice coming in from outside (menu, CLI flag, argument).
 * @throws {Error} when the choice is not rock, paper or scissors
 */
export const normalizeChoice = (choice) => {
  if (!isValidChoice(choice)) {
    throw new Error(
      `Invalid choice: ${JSON.stringify(choice)}. ` +
        `Expected one of: ${CHOICES.join(', ')}.`
    );
  }

  return choice.trim().toLowerCase();
};

/** The computer's move — an even pick between the three choices. */
export const getComputerChoice = () =>
  CHOICES[Math.floor(Math.random() * CHOICES.length)];

/**
 * Decides a round from the player's point of view.
 * @returns {'win'|'lose'|'tie'}
 */
export const determineWinner = (playerChoice, computerChoice) => {
  const player = normalizeChoice(playerChoice);
  const computer = normalizeChoice(computerChoice);

  if (player === computer) return 'tie';

  return BEATS[player] === computer ? 'win' : 'lose';
};

/**
 * Plays one round and returns the outcome as plain data.
 * The computer's choice can be passed in to make a round predictable in tests.
 * @returns {{playerChoice: string, computerChoice: string, result: 'win'|'lose'|'tie'}}
 */
export const playRound = (playerChoice, computerChoice = getComputerChoice()) => {
  const player = normalizeChoice(playerChoice);
  const computer = normalizeChoice(computerChoice);

  return Object.freeze({
    playerChoice: player,
    computerChoice: computer,
    result: determineWinner(player, computer),
  });
};

/** A short sentence explaining why the round went the way it did. */
export const describeRound = ({ playerChoice, computerChoice, result }) => {
  if (result === 'tie') return `Both picked ${playerChoice} — it's a tie!`;

  const [winner, loser] =
    result === 'win'
      ? [playerChoice, computerChoice]
      : [computerChoice, playerChoice];

  const verb = winner === 'scissors' ? 'cuts' : winner === 'rock' ? 'crushes' : 'covers';

  return `${winner} ${verb} ${loser} — you ${result === 'win' ? 'win' : 'lose'}!`;
};
