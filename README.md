# Star Game

This app was completely vibe coded on my phone, and I have not reviewed the code at all myself.

## What is it?

A star-placement logic puzzle. Each board is split into regions, and the goal is to place stars while following the rules below.

## How to Play

- Place exactly one star in every row.
- Place exactly one star in every column.
- Place exactly one star in every region.
- Stars may not touch diagonally.
- Click a cell once to mark it as not a candidate, click again to place a star.

## Requirements

- Node.js (includes npm)

## Install and Run

```bash
npm install
npm run dev
```

To expose the dev server beyond localhost (for example, if you want to open it from another device on your network), use:

```bash
npm run dev -- --host
```

## Termux on Android

This should run without issue on Termux on Android. After `npm run dev`, visit the local server at `http://localhost:5173` on your phone.
