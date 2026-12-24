# Sakura

Two dark themes for Claude, each with a live background, and a small menu to switch between them.

- **Sakura**: a cherry branch in blossom hangs over a plum-black night, and pastel pink petals fall across the window. They drift on a light breeze, scatter when you click, and sometimes settle on the prompt box.
- **Moonlight**: rain runs down the window on a navy-black night, with a big moon in the corner. Each drop shows the sky upside down, as real drops do. Your pointer wipes the glass, and a click shakes drops loose.

The colors stay dark whatever mode Claude is in, and the scene dims behind the conversation so the words stay easy to read.

It is made for the Claude desktop app, and was tested with Claude Code 2.1.355 on a Mac.

## Switch between the themes

The names Sakura and Moonlight are in the row at the foot of the message box, to the left of the model name. Click the one you want. The check mark shows which one is on.

In a narrow window the menu is a single button with the name of the theme that is on. Click it to go to the other one. You can also type `/switch-theme` and press Enter.

Your choice is kept for new sessions and after a restart. Other sessions you have open change within a few seconds.

## Install

At the prompt of a terminal session:

```
/plugin install sakura --marketplace anhbanlinhle/claude-sakura
```

Answer `y` to add the marketplace, then press Enter to install the theme for all your projects.

From a shell:

```
claude plugin install sakura --marketplace anhbanlinhle/claude-sakura
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, then Add marketplace with `anhbanlinhle/claude-sakura`, then Add plugin.

Sessions that were already open in the desktop app show the theme after you restart the app.

This repository is private, so you need two things first: an invitation to it on GitHub, and a computer where git can already reach GitHub (an SSH key, or `gh auth login` followed by `gh auth setup-git`). The install does not ask you to sign in.

## What is inside

- `hooks/register.tsx` sets the theme, draws the menu and puts the scene behind the app.
- `hooks/looks.ts` holds the two themes: their colors and the shape of your messages.
- `hooks/petals.ts` is Sakura's live scene: the branch, the flowers and the falling petals.
- `hooks/night.ts` is the still picture shown until that scene starts.
- `hooks/rain.ts` is Moonlight's live scene, and `hooks/rain-still.ts` is its still picture.
- `hooks/make-colors.js` works out the full set of colors from a few, and checks that text stays readable.
- `types/index.d.ts` names the one thing the theme keeps while a session runs: which look is on.
- `tests/` checks both looks and the menu. Run it with `claude plugin test .` in this folder.

If you change the shapes in `petals.ts`, keep them few and large. Claude limits how much each group of shapes may draw, and hides the whole group without a message when it goes over.
