# Sakura

A dark sakura theme for Claude. A cherry branch in blossom hangs over a plum-black night, and pastel pink petals fall across the window. They drift on a light breeze, scatter when you click, and sometimes settle on the prompt box. The colors stay dark whatever mode Claude is in, and the scene dims behind the conversation so the words stay easy to read.

It is made for the Claude desktop app, and was tested with Claude Code 2.1.355 on a Mac.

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

- `hooks/register.tsx` sets the colors and puts the scene behind the app.
- `hooks/petals.ts` is the live scene: the branch, the flowers and the falling petals.
- `hooks/night.ts` is the still picture shown until the live scene starts.
- `hooks/make-colors.js` works out the full set of colors from a few, and checks that text stays readable.
- `tests/look.test.tsx` checks the look. Run it with `claude plugin test .` in this folder.

If you change the shapes in `petals.ts`, keep them few and large. Claude limits how much each group of shapes may draw, and hides the whole group without a message when it goes over.
