/**
 * Game state: the running tally of wins, losses and ties.
 *
 * Stats objects are frozen and never mutated. Every update returns a brand new
 * frozen object, so a round can never quietly change a tally somebody else is
 * still holding a reference to.
 */

/** Maps a round result to the counter it increments. */
const RESULT_FIELD = Object.freeze({
  win: 'wins',
  lose: 'losses',
  tie: 'ties',
});

/** A fresh scoreboard with everything at zero. */
export const createStats = () =>
  Object.freeze({ wins: 0, losses: 0, ties: 0, roundsPlayed: 0 });

/**
 * Returns a NEW stats object with the given result counted.
 * @param {object} stats - the current (frozen) stats
 * @param {'win'|'lose'|'tie'} result
 */
export const recordResult = (stats, result) => {
  const field = RESULT_FIELD[result];

  if (!field) {
    throw new Error(
      `Unknown round result: ${JSON.stringify(result)}. ` +
        `Expected one of: ${Object.keys(RESULT_FIELD).join(', ')}.`
    );
  }

  return Object.freeze({
    ...stats,
    [field]: stats[field] + 1,
    roundsPlayed: stats.roundsPlayed + 1,
  });
};

/** Win percentage as a whole number (0 when nothing has been played yet). */
export const winRate = (stats) =>
  stats.roundsPlayed === 0
    ? 0
    : Math.round((stats.wins / stats.roundsPlayed) * 100);

// --- Session store -------------------------------------------------------
// A single place to read/write the stats for the current session. The value
// held here is always one of the frozen objects created above.

let sessionStats = createStats();

export const getStats = () => sessionStats;

export const setStats = (next) => {
  sessionStats = next;
  return sessionStats;
};

/** Wipes the scoreboard back to zeros. */
export const resetStats = () => setStats(createStats());
