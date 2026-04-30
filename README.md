# 🎀 PulseBeat

> *Some games you play. This one feels the music with you.*

**[🔴 Play Now → pullsebeat.netlify.app](https://pullsebeat.netlify.app/)**

---

PulseBeat is a rhythm-reactive arcade game where the music isn't background noise — it's the engine.

The Web Audio API listens to bass frequencies in real time and drives everything: the chaos meter climbs, effects stack, the screen shakes, and the visuals go absolutely feral. No scripted events. No fixed patterns. Every session hits different depending on what's playing.

---

## 🌸 Features

- **Real-time beat detection** — live frequency analysis every frame. the bass speaks, the game listens.
- **Chaos system** — a meter that fills with every beat. hit 100% and everything resets harder than before.
- **Stacking effects** — speed surges, gravity flips, control inversions, ghost ball teleports, paddle shrinks. they overlap. they ruin you beautifully.
- **Layered neon visuals** — multi-layer glow on every element. paddle, ball, HUD, star — all hand-tuned to pop.
- **Mirrored audio visualizer** — frequency bars bloom outward from center in real time.
- **Live HUD** — velocity, chaos %, game state (NOMINAL → UNSTABLE → CRITICAL), rolling event log.
- **Session report** — animated end screen with uptime, max velocity, events survived, and final score.

---

## 🎮 Controls

| Action | Input |
|---|---|
| Move paddle | Mouse or Arrow Keys |
| Restart | `R` |

---

## 🛠 Tech Stack

- HTML5 Canvas
- Vanilla JavaScript
- Web Audio API

No frameworks. No dependencies. Just browser-native APIs.

---

## 📸 Preview

![PulseBeat Preview](assets/gameplay.gif)

---

## 🚀 Run Locally

```bash
git clone https://github.com/Learner2006/pulsebeat.git
cd pulsebeat
open index.html
```

No npm. No build step. Just open and play.

---

## 🔮 What's Next

- Multi-band detection — bass, mids, and highs each driving different systems
- More chaos effects — screen inversion, multi-ball, time dilation
- BPM-based difficulty scaling
- Custom music support
- Mobile touch support

---

## 💡 The Idea

> *What if a game didn't just sync to music — but actually responded to it?*

Not tap-on-beat. Not a visualizer. Something that gets more dangerous the harder the track hits, where losing feels cinematic and winning feels earned.

That's PulseBeat.

---

*made with 🩷 and an unreasonable amount of neon.*