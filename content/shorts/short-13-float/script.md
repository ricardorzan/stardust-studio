# Short 13 — Why 0.1 + 0.2 !== 0.3 (20s test reel)

**Niche:** Dev tips / Computer Science  
**Format:** 1080×1920 @ 30fps, **20.0s** (600 frames)  
**Hook:** `0.1 + 0.2` ≠ `0.3` in a live terminal card, already resolved at frame 0.

## Beat Sheet

| Time | Frames | Beat | On Screen | VO |
|---|---|---|---|---|
| 0.0–3.0s | 0–90 | HOOK | BigTitle `0.1 + 0.2 / ≠ 0.3` + Terminal `> 0.1 + 0.2 === 0.3` → `false` + Kicker `NOT A BUG` | "Point one plus point two... equals false?" |
| 3.0–8.0s | 90–240 | SETUP | Split comparison: `BASE 10 (HUMANS)` `1/10 = 0.1` vs `BASE 2 (COMPUTERS)` `0s & 1s only` | "Humans count in base ten. Computers only speak base two." |
| 8.0–14.5s | 240–435 | REVEAL | `0.1` expands to `0.00011001100110011...` (infinite), compared to `1/3 = 0.3333...`, then 64-bit IEEE-754 truncates at bit 53 (`+0.00000000000000004`) | "In binary, point one repeats forever. Like one third in decimal. So your CPU rounds it." |
| 14.5–20.0s | 435–600 | LOOP | `0.1 + 0.2 = 0.30000000000000004` settles back into the Frame 0 `0.1 + 0.2 ≠ 0.3` challenge card | "That tiny rounding error is why..." |

## Production Notes
- Total VO: ~44 words across 20s (~2.2 wps average with clean breathing room).
- Last line ("That tiny rounding error is why...") loops directly into the hook ("Point one plus point two... equals false?").
- Frame 599 matches Frame 0 for a seamless loop.
