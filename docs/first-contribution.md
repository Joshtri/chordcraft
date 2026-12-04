# Your first contribution, step by step

Never used GitHub before? This walks you through adding a chord diagram to ChordCraft using only your browser. It takes about 15 minutes. Nothing you do here can break the app: every change is checked and reviewed before it goes live.

## 1. Make a GitHub account

Sign up at [github.com/signup](https://github.com/signup). It's free.

## 2. Pick an issue

Open the list of [chord issues](https://github.com/Joshtri/chordcraft/issues?q=is%3Aissue+is%3Aopen+label%3A%22chord+data%22). Choose one and leave a comment like "I'd like to do this one" so nobody else starts on it.

## 3. Work out the fingering

For each chord, write the six strings from the **thickest (low E) to the thinnest (high e)**:

- `x` for a string you don't play
- `0` for an open string
- a number for the fret you press

For example `Am7/G` played as 3 0 2 0 1 0 becomes `"302010"`.

Optionally, write which finger presses each string in the same order (`1` index, `2` middle, `3` ring, `4` pinky, `0` none): `"302010"`.

## 4. Edit the file on GitHub

1. Open [packages/core/data/guitar-chords.json](https://github.com/Joshtri/chordcraft/blob/main/packages/core/data/guitar-chords.json).
2. Click the **pencil icon** (Edit this file). GitHub will offer to make your own copy ("fork"); accept it.
3. Add a line for your chord in alphabetical order, copying the style of the lines around it:

   ```json
   "Am7/G": [{ "frets": "302010", "fingers": "302010" }],
   ```

   Every line ends with a comma, except the very last chord in the list.
4. Click **Commit changes…**, write a short message like `Add Dm/C diagram`, and choose **Propose changes**.
5. On the next page click **Create pull request**. In the description, write `Closes #` followed by the issue number (for example `Closes #8`).

## 5. Wait for the checks

A few automatic checks run on your pull request. One of them plays your chord in theory: it checks that the root note is there, that the bass note is the lowest, and that every note belongs to the chord.

- **Green tick:** you're done. A maintainer will review and merge it.
- **Red cross:** click **Details** to see which chord and why, fix it by editing the file again in your pull request (**Files changed** → **…** → **Edit file**), and the checks run again. Stuck? Just ask in the pull request.

Once it's merged, your diagram is in the app for everyone, and you're listed as a ChordCraft contributor. Thank you!

## Next

- Add more chords, or [section names in your language](../packages/core/data/README.md#adding-a-section-name).
- Want to try code? See [CONTRIBUTING.md](../CONTRIBUTING.md) and the [good first issues](https://github.com/Joshtri/chordcraft/labels/good%20first%20issue).
