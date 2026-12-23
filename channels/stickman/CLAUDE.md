# Stickman fights and comedy
Original stickman heroes: a short fight that ends in a funny twist. Three kinds, marked in `topics.md`; follow the order there so the kinds alternate:
- **[story]** 20-40 s, Hindi voices, the recurring heroes.
- **[silent]** 12-25 s, no dialogue, so no `lines.json`. Told only by poses, timing and sound effects, clear to someone who knows no Hindi. At most three words on screen.
- **[loop]** 8-14 s, silent, `loop: true`. The end IS the beginning: same pose, same camera, same speed, and the sound carries over the cut. No end card and no question on screen (put it in the caption). The best loop makes the ending cause the beginning.

Rules:
- ONLY our own characters from `characters.md`. No Marvel, DC, anime or game characters, names, costumes, logos or signature moves.
- Cartoon action: no blood or gore, nobody dies on screen: a hit means stars, dust, a flying hat. Bows, cartoon guns and space blasters are fine, in simple invented shapes, never a real gun model. Bullets and arrows are the joke: dodged, caught, bent, bounced back. No jokes about religion, caste, region, gender or looks.
- Build moves (punch, kick, dodge, fall) as reusable functions in `channels/stickman/moves.ts`; the build copies it next to the scene, so import from `./moves` (and `../kit`). Create it with the first episode. Later only add to it: changing an existing move would change episodes already reviewed. A good hit has wind-up, contact, 2-3 frozen frames, shake, recoil.
- In a [story], the twist must follow from a hero's known weakness. [silent] and [loop] can use unnamed stickmen. Two characters can have different voices.
- `facts` can be empty. The facts reviewer then checks originality and the content rules above.
