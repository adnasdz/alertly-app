import { useEffect, useRef, useState } from "react";
import { createDeck } from "./memoryGame.js";
import { usePageDisguise } from "./usePageDisguise.js";
import styles from "./DiscreetPage.module.css";

/** A memory card game with no visible link to the rest of the app. Two taps on "v1.0" go back. */
export function DiscreetPage({ theme, onExit }) {
  const [deck, setDeck] = useState(createDeck);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const lastTapRef = useRef(0);

  usePageDisguise(theme);

  const won = matched.length === deck.length;

  useEffect(() => {
    if (open.length !== 2) return undefined;
    const timer = setTimeout(() => setOpen([]), 800);
    return () => clearTimeout(timer);
  }, [open]);

  function flip(index) {
    if (open.length === 2 || open.includes(index) || matched.includes(index)) return;

    if (open.length === 0) {
      setOpen([index]);
      return;
    }

    const [first] = open;
    setMoves((count) => count + 1);

    if (deck[first].symbol === deck[index].symbol) {
      setMatched((previous) => [...previous, first, index]);
      setOpen([]);
    } else {
      setOpen([first, index]);
    }
  }

  function newGame() {
    setDeck(createDeck());
    setOpen([]);
    setMatched([]);
    setMoves(0);
  }

  function handleVersionTap() {
    const now = Date.now();
    if (now - lastTapRef.current < 1500) onExit();
    lastTapRef.current = now;
  }

  return (
    <main className={styles.page} data-theme={theme}>
      <div className={styles.game}>
        <h1 className={styles.title}>Tile Match</h1>
        <p className={styles.subtitle}>Find all matching pairs.</p>

        <div className={styles.toolbar}>
          <p role="status">
            {won
              ? `Well done! Solved in ${moves} moves.`
              : `Moves: ${moves} · Pairs: ${matched.length / 2}/${deck.length / 2}`}
          </p>
          <button type="button" className={styles.newGame} onClick={newGame}>
            New game
          </button>
        </div>

        <div className={styles.board}>
          {deck.map((card, index) => {
            const shown = open.includes(index) || matched.includes(index);
            return (
              <button
                key={index}
                type="button"
                className={styles.card}
                data-shown={shown}
                data-matched={matched.includes(index)}
                aria-label={`Card ${index + 1}, ${shown ? card.name : "face down"}`}
                onClick={() => flip(index)}
              >
                <span aria-hidden="true">{shown && card.symbol}</span>
              </button>
            );
          })}
        </div>

        <footer className={styles.footer}>
          <button type="button" className={styles.version} onClick={handleVersionTap}>
            v1.0
          </button>
        </footer>
      </div>
    </main>
  );
}
