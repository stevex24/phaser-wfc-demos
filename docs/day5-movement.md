# Day 5 — Walk the False Junction

From the repository, run `python3 -m http.server 8000` and open
http://localhost:8000/false_junction.html. Use Left / Right or the page buttons.
Run `node --test` to check the model and controller.

This page draws its own blue/gold walkway and placeholder character with
Canvas; it doesn't load the Kenney demo, Phaser, or external assets.

On each step, the controller asks the level graph for a legal neighbor, projects
the two endpoints, then interpolates between those screen coordinates in
240 milliseconds. For example, `start=(-3,0,0)` projects to `(-120,-72)`
relative to the origin, and `low1=(-2,0,0)` projects to `(-80,-48)`.
The character's feet move between those points, and a sine wave swings the limbs.
The canvas view scales and centers the result; it does not change the graph.

At `lowJ` and `highJ` the projected locations coincide. Right at `lowJ`
or Left at `highJ` crosses that explicit graph edge without sliding the
character. The position label shows the change; the next step visibly moves
again. This is a movement preview, not yet the finished puzzle. The construction
reveal is Day 6, and the win interaction and reset are Day 7.
