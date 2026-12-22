# Physics ASMR
Satisfying simulations, 20-40 s: rolling, bouncing, falling, flying. No voice, so no `lines.json`; very little text, in simple English, because the audience is global.
- Real simulation in `cues.py` with a fixed time step and a fixed random seed. Save positions and hit times. `scene.tsx` draws them, `sound.py` plays a soft tuned note (kalimba, marimba) on each hit, in one scale. More than about 12 hits a second turns to noise: thin them out.
- Always one open question the viewer waits for: which ball wins, does the last ring break?
- The result must come from the simulation. Try seeds until the ending is tense, never fake it.
- `facts` holds the physics used (gravity, bounce) and anything exaggerated.
- Change the mechanism each time, not just the colours.
