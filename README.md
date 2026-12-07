# ♞ Chess Tutor

A free, interactive chess tutor that runs entirely in the browser. No build step, no dependencies, no tracking. Made for players **above 1000 Elo** who want to go beyond the basics.

**Four sections:** Openings · Middlegame tactics · Endgames · Strategy

## Features

- **Guided lessons** with short explanations for every move, a chess.com-inspired dark UI and green board.
- **Arrows** show the move in the current line (orange) and other options (blue).
- **"What if" variations**: click a variation to play it out on the board, then return to the main line.
- **Practice mode**: you play the moves; wrong moves are rejected, and a hint arrow appears after two misses.
- **Free play** inside any lesson: drag or click pieces (full legal-move rules: castling, en passant, promotion, check, pins).
- Legal-move dots, last-move highlight, board flip (`F`), step with `←` `→`, progress saved in your browser.
- Every lesson is checked automatically (`npm test`) so the moves are always legal and "mate" labels are real mates.

## Lessons

| Section | Lesson | Level |
|---|---|---|
| Openings | Italian Game: Giuoco Piano (Evans, Möller and quiet d3 variations) | 1000–1400 |
| Openings | Sicilian Defence: Najdorf, played as Black | 1200–1600 |
| Openings | Queen’s Gambit Declined (Accepted and Slav variations) | 1100–1500 |
| Middlegame | Tactics: Legal’s Mate | 1000–1300 |
| Endgames | Rook endgame: the Lucena position | 1200–1600 |
| Strategy | Minority attack in the Carlsbad structure | 1400–1700 |

## Run locally

```bash
git clone https://github.com/zahrasalehi/chess-tutor.git
cd chess-tutor
python3 -m http.server 8000     # or: npm start
# open http://localhost:8000
```

You can also open `index.html` directly in a browser.

## Project structure

```
index.html          page layout
css/style.css       styling
js/engine.js        board + chess rules (legal moves, castling, en passant, promotion)
js/lessons.js       lesson data: add new lessons here
js/app.js           UI, lesson player, practice and free play
tests/validate.js   checks every lesson move and variation
.github/workflows/  CI + GitHub Pages deployment
```

## Add a lesson

Add an object to `LESSONS` in `js/lessons.js`:

```js
{
  id: "my-lesson", cat: "opening",        // opening | middle | end | strat
  title: "My Lesson", elo: "1200–1600",
  side: "w",                               // the side the student plays: "w" or "b"
  fen: "…",                                // optional start position (defaults to the initial position)
  intro: "Optional text shown before the first move.",
  steps: [
    // [move in UCI, label, explanation, optional variations]
    ["e2e4", "1. e4", "Why this move is played."],
    ["e7e5", "1… e5", "…", [["Variation name", "g8f6 b1c3", "What it shows"]]]
  ],
  end: "<h3>Lesson complete</h3><p>Summary.</p>"
}
```

- Moves are UCI (`e2e4`, `e1g1` for castling, `b7b8q` for promotion).
- A variation is played from the position **before** the step it is attached to.
- End a label with `#` for checkmate; the tests verify it.
- Run `npm test` before committing.

## Roadmap

- SVG piece set so pieces look identical on every device.
- More lessons: Ruy Lopez, French, Caro-Kann, smothered mate, back-rank tactics, Philidor position, good vs. bad bishops.
- Move list, lesson search, and a built-in puzzle mode.

## Contributing

Pull requests with new lessons are welcome. Please keep explanations short, double-check lines against a reliable source, and make sure `npm test` passes.

## License

MIT. See [LICENSE](LICENSE).
