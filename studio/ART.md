# Rally Studio — Art brief (102 games)

Every game is already playable with built-in vector art. Your art replaces it file by file: drop a file in, I rebuild and republish, and the game uses it automatically. Anything you skip keeps the built-in look, so you can deliver in any order.

**Totals:** 102 thumbnails + 276 in-game files (the card games share one set).

## How to deliver

Put files in one folder per game, named exactly as below, and send them as a zip (any number of games at a time):

```
art/
  brick-breaker/
    thumbnail.png
    paddle.png
    ball.png
  _shared/
    card-back.png      ← used by all 6 card games
    card-front.png
```

## Specs that apply to everything

- **Format:** PNG (JPG or WebP fine for thumbnails and backgrounds). sRGB.
- **Size:** the sizes listed are the size the game draws at. Deliver **2×** (e.g. 64x64 → 128x128) so it stays sharp on phones. Keep the same aspect ratio.
- **Sprites:** transparent background, subject centred and filling the canvas with a little padding, no drop shadow (the game adds one where needed).
- **Direction:** when a sprite says "facing RIGHT" or "pointing UP", draw it that way; the game rotates and flips it.
- **Tintable:** draw it in white and light greys with dark outlines only where needed; the game colours it at runtime (used for anything that comes in several colours).
- **Backgrounds:** no characters, no text, no UI. Keep the centre calm so gameplay reads on top. They're cropped to fill, so keep important detail away from the edges.
- **No text in art** (except thumbnails, see below) so the games stay translatable.
- **Original work only:** no existing characters, logos, brands or likenesses.
- **Style:** pick one house style and keep it across games (bold, friendly, high-contrast shapes read best at small sizes). Every game page shows the thumbnail next to other games, so consistency there matters most.

### Thumbnails (every game)

- `thumbnail.png`, **1024x768** (4:3), no transparency.
- Show the game's hook at a glance: the main character or object mid-action. Big shapes, few details; it is shown as small as 200px wide.
- The game title may be included but keep it large and short, or leave it off (the site prints the title under the card).
- Until you deliver one, the site uses a screenshot of the game's title screen.


## Action (27)

### Brick Breaker — `brick-breaker/`
Bounce the ball off your paddle and smash every brick. Catch power-ups for wider paddles, multi-ball and lasers. Clear the wall to move to the next, harder layout.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| paddle.png | 160x32 | The player's paddle, horizontal capsule. |
| ball.png | 32x32 | Small glowing ball. |
| brick.png | 96x40 | One brick, tintable (white/grey); the game colours rows. |
| background.png | 540x720 | Full background, no characters or text. Dark, calm backdrop so bricks pop. |

### Asteroid Drift — `asteroid-drift/`
Pilot a small ship through a field of drifting rocks. Blast big asteroids into smaller ones, grab shield pickups and survive as long as you can.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ship.png | 64x64 | Top-down spaceship pointing RIGHT. |
| rock.png | 128x128 | Rough asteroid, round silhouette. |
| background.png | 800x600 | Full background, no characters or text. Deep space, stars, faint nebula. |

### Galaxy Defender — `galaxy-defender/`
Waves of aliens march down the screen. Slide your cannon, hide behind shields and clear each wave before they land. Every wave gets faster.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 72x48 | Player cannon, top-down/front view. |
| alien-a.png | 56x40 | Small alien, front view. |
| alien-b.png | 56x40 | Medium alien, front view. |
| alien-c.png | 56x40 | Large alien, front view. |
| ufo.png | 80x36 | Bonus saucer. |
| background.png | 540x720 | Full background, no characters or text. Starfield. |

### Paper Plane — `paper-plane/`
Keep a paper plane aloft through an endless row of pillars. One tap lifts it a little; gravity does the rest. How far can you glide?

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| plane.png | 80x56 | Folded paper plane, side view facing right. |
| pillar.png | 96x512 | Tall obstacle column (the game flips it for the top). |
| background.png | 540x720 | Full background, no characters or text. Soft sky with clouds. |

### Paddle Duel — `paddle-duel/`
The classic two-paddle rally, sharpened. Hit the ball near the paddle's edge for sharper angles. First to 7 wins. Play the computer or a friend on one keyboard.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| paddle.png | 24x120 | Vertical paddle. |
| ball.png | 28x28 | Ball. |
| background.png | 800x600 | Full background, no characters or text. Arena floor, centre line optional. |

### Road Hopper — `road-hopper/`
Hop across busy roads and rivers. Dodge cars, ride logs across the water and reach the far bank. Each crossing scores; keep going as traffic speeds up.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| hopper.png | 48x48 | The player character (a small animal), top-down. |
| car.png | 96x48 | Car, top-down, facing RIGHT. |
| truck.png | 160x48 | Truck, top-down, facing RIGHT. |
| log.png | 192x44 | Floating log, top-down. |

### Gem Maze — `gem-maze/`
Race through a maze collecting every gem while patrol robots hunt you. Grab a power cell to short-circuit them for a few seconds.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 40x40 | The player character, top-down, facing RIGHT. |
| robot.png | 40x40 | Patrol robot, front view. |
| gem.png | 20x20 | Small collectible gem. |
| power.png | 28x28 | Power cell. |

### Sky Shield — `sky-shield/`
Meteors rain down on your cities. Tap the sky to launch interceptors that burst and catch anything nearby. Protect at least one city to reach the next wave.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| city.png | 96x48 | Small city skyline block. |
| launcher.png | 80x56 | Ground launcher dome. |
| background.png | 800x600 | Full background, no characters or text. Night sky over a horizon, ground strip at the bottom 60px. |

### Rooftop Run — `rooftop-run/`
Sprint across city rooftops at ever-rising speed. Jump the gaps, hold to jump higher and grab coins along the way.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| runner.png | 48x64 | Running character, side view facing RIGHT. |
| roof.png | 256x128 | Rooftop block top edge (tiles horizontally). |
| background.png | 800x450 | Full background, no characters or text. City skyline at dusk, wide. |

### Stack Up — `stack-up/`
Drop each sliding block onto the tower. Whatever overhangs gets sliced off, so the tower narrows with every miss. Land a perfect drop to keep it wide.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| background.png | 540x720 | Full background, no characters or text. Gentle gradient sky; the tower is drawn by the game. |

### Sky Hopper — `sky-hopper/`
Bounce upward from platform to platform. Springs launch you higher, crumbling platforms break, and the climb never ends.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| hopper.png | 56x56 | Bouncy character, front view. |
| platform.png | 96x24 | Platform. |
| spring.png | 32x24 | Spring. |
| background.png | 540x720 | Full background, no characters or text. Sky that works when the camera keeps climbing (tileable vertically if possible). |

### Slice It — `slice-it/`
Fruit flies into the air. Swipe to slice it before it falls, chain several in one swipe for combos, and never touch the bombs.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| fruit-1.png | 80x80 | Watermelon-style fruit. |
| fruit-2.png | 80x80 | Orange-style fruit. |
| fruit-3.png | 80x80 | Apple-style fruit. |
| fruit-4.png | 80x80 | Pineapple-style fruit. |
| bomb.png | 80x80 | Cartoon bomb. |
| background.png | 800x600 | Full background, no characters or text. Wooden or kitchen backdrop. |

### Mole Smash — `mole-smash/`
Moles pop out of their holes for a split second. Bop as many as you can in 60 seconds. Golden moles are worth more; don't hit the rabbits.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| mole.png | 96x96 | Cheeky mole popping up, front view. |
| mole-gold.png | 96x96 | Golden mole. |
| rabbit.png | 96x96 | Rabbit (don't hit). |
| hole.png | 128x64 | Dirt hole. |
| background.png | 600x600 | Full background, no characters or text. Grassy field. |

### Bubble Pop — `bubble-pop/`
Aim and fire bubbles into the cluster above. Match three of a colour to pop them, and anything left hanging drops too. Clear the board before it reaches the bottom.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| bubble.png | 64x64 | Glossy bubble, tintable (white/grey). |
| shooter.png | 96x96 | Bubble launcher, seen from behind, pointing UP. |
| background.png | 540x720 | Full background, no characters or text. Soft underwater or sky backdrop. |

### Log Toss — `log-toss/`
Throw knives into a spinning log. Every knife must land in clear wood; hit another knife and it's over. Bonus apples on the rim are worth extra.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| knife.png | 24x112 | Throwing knife, point UP. |
| log.png | 256x256 | Round log end, seen face-on. |
| apple.png | 40x40 | Apple. |
| background.png | 540x720 | Full background, no characters or text. Wood workshop backdrop. |

### Spike Jump — `spike-jump/`
An auto-running cube races through a course of spikes and blocks. Time your jumps to the beat of the level; one touch on a spike sends you back.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| cube.png | 48x48 | The player's cube with a face or pattern. |
| spike.png | 48x48 | Triangle spike. |
| block.png | 48x48 | Solid block. |
| background.png | 800x450 | Full background, no characters or text. Wide neon backdrop. |

### Arena Blaster — `arena-blaster/`
Hold the arena against waves of chasers and shooters. Your blaster fires automatically at the nearest enemy; you just keep moving and grab upgrades.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 48x48 | Player, top-down. |
| chaser.png | 40x40 | Fast melee enemy, top-down. |
| shooter.png | 44x44 | Ranged enemy, top-down. |
| floor.png | 800x600 | Arena floor, top-down. |

### Bug Blaster — `bug-blaster/`
A segmented bug snakes down through a field of stones. Shoot it apart; every hit splits it in two. Watch out for the spider darting along the bottom.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| shooter.png | 40x40 | Player's blaster, top-down. |
| segment.png | 32x32 | One bug body segment. |
| head.png | 32x32 | Bug head, facing RIGHT. |
| stone.png | 32x32 | Stone block. |
| spider.png | 48x36 | Spider. |

### Moon Lander — `moon-lander/`
Ease your lander onto the landing pads with limited fuel. Touch down gently and level to score; smaller pads pay more.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| lander.png | 56x56 | Lunar lander, side view, upright. |
| background.png | 800x600 | Full background, no characters or text. Starry sky, distant planet; the ground is drawn by the game. |

### Star Strike — `star-strike/`
A vertical space shooter. Weave through bullet patterns, collect weapon upgrades and take down the boss at the end of every wave.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ship.png | 64x64 | Player ship, pointing UP. |
| enemy-1.png | 48x48 | Small enemy ship, pointing DOWN. |
| enemy-2.png | 64x64 | Heavy enemy ship, pointing DOWN. |
| boss.png | 200x140 | Boss ship, pointing DOWN. |
| powerup.png | 36x36 | Weapon upgrade. |
| background.png | 540x720 | Full background, no characters or text. Space, tileable vertically. |

### Hexa Dodge — `hexa-dodge/`
Walls close in from every side of a spinning hexagon. Circle the centre and slip through the gaps. Survive 60 seconds to master it.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Blast Maze — `blast-maze/`
Drop bombs to clear crates and trap your rivals in a maze arena. Power-ups add bombs and blast range. Last one standing wins.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 44x44 | Player, front view. |
| rival.png | 44x44 | Rival, front view (tintable). |
| bomb.png | 40x40 | Round bomb. |
| crate.png | 44x44 | Breakable crate. |
| wall.png | 44x44 | Solid wall block. |

### Tank Duel — `tank-duel/`
Turn-based artillery over rolling hills. Set your angle and power, read the wind and lob shells at the enemy tank. Every hit carves the terrain.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tank.png | 64x40 | Small tank body, side view facing RIGHT (barrel drawn by the game). |
| background.png | 800x500 | Full background, no characters or text. Sky only, the hills are drawn by the game. |

### Target Range — `target-range/`
Targets pop up, slide and flip across a fairground range. Hit as many as you can in 60 seconds; bullseyes score triple and misses cost you.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| target.png | 96x96 | Round bullseye target. |
| duck.png | 80x64 | Fairground tin duck, side view facing RIGHT. |
| background.png | 800x600 | Full background, no characters or text. Fairground shooting gallery stall. |

### Beat Tap — `beat-tap/`
Notes fall down four lanes in time with the music. Tap each one as it crosses the line. Perfect timing builds your combo multiplier.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| note.png | 96x40 | Falling note, tintable (white/grey). |
| background.png | 540x720 | Full background, no characters or text. Stage / concert lights. |

### Marble Chain — `marble-chain/`
A chain of marbles rolls along a winding track. Fire marbles into it to make groups of three and stop the chain before it reaches the end.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| shooter.png | 96x96 | Marble launcher seen from above, pointing RIGHT. |
| marble.png | 40x40 | Marble, tintable (white/grey). |
| background.png | 800x600 | Full background, no characters or text. Ancient stone courtyard, top-down. |

### Pixel Quest — `pixel-quest/`
A compact platformer across 8 hand-built levels. Run, jump, stomp critters, grab coins and reach the flag. Your progress saves.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| hero.png | 40x48 | Hero, side view facing RIGHT. |
| critter.png | 40x36 | Walking enemy, side view facing LEFT. |
| coin.png | 24x24 | Coin. |
| tile.png | 40x40 | Ground tile (tileable). |
| flag.png | 40x80 | Goal flag. |
| background.png | 800x450 | Full background, no characters or text. Wide outdoor parallax backdrop. |

## Sports (11)

### Hoop Shot — `hoop-shot/`
Flick the ball toward the hoop. Swishes score extra, the hoop starts moving after 10 points, and you have 60 seconds.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ball.png | 72x72 | Basketball. |
| hoop.png | 160x120 | Hoop with backboard, front view. |
| background.png | 540x720 | Full background, no characters or text. Gym or street court. |

### Penalty Kick — `penalty-kick/`
Five shots, one goalkeeper. Curve the ball into the corners past a keeper who learns your habits. Then take your turn in goal.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ball.png | 48x48 | Football (soccer ball). |
| keeper.png | 120x140 | Goalkeeper, front view, arms out. |
| background.png | 800x600 | Full background, no characters or text. Goal mouth and pitch, viewed from behind the penalty spot. |

### Mini Golf — `mini-golf/`
Nine compact holes with ramps, bumpers and water. Drag back to aim and set power, then sink each hole in as few strokes as you can.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ball.png | 24x24 | Golf ball, top-down. |
| flag.png | 32x64 | Hole flag. |
| grass.png | 64x64 | Grass tile, top-down (tileable). |

### Strike Lanes — `strike-lanes/`
Ten frames of bowling. Line up, add spin, and send the ball down the lane. Strikes and spares score just like the real game.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ball.png | 64x64 | Bowling ball, top-down. |
| pin.png | 32x32 | Bowling pin, top-down. |
| lane.png | 540x720 | Bowling lane, top-down, long wooden lane. |

### Air Hockey — `air-hockey/`
Fast table hockey against the computer or a friend. Smash the puck off the rails into the opponent's goal. First to 7.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| mallet.png | 80x80 | Mallet, top-down, tintable (white/grey). |
| puck.png | 56x56 | Puck, top-down. |
| table.png | 540x720 | Air-hockey table, top-down, goals top and bottom. |

### Bullseye — `bullseye/`
Archery at long range. Read the wind, set your angle and draw strength, and land 10 arrows as close to the centre as you can.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| archer.png | 80x120 | Archer drawing a bow, side view facing RIGHT. |
| target.png | 64x160 | Target, side view. |
| background.png | 800x500 | Full background, no characters or text. Archery field. |

### Darts — `darts/`
Count down from 301 to exactly zero, finishing on a double. Your aim wobbles a little; steady it and throw.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| board.png | 560x560 | Dartboard face (20 segments, standard numbering). |
| dart.png | 40x120 | Dart, pointing UP. |

### Blob Volley — `blob-volley/`
Two bouncy blobs, one beach ball, a net in the middle. Jump, head the ball and land it on the other side. First to 7.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| blob.png | 96x64 | Blob character, half-dome shape, tintable (white/grey). |
| ball.png | 48x48 | Beach ball. |
| background.png | 800x500 | Full background, no characters or text. Beach with sky. |

### Curling — `curling/`
Slide stones down the ice and curl them into the house. Knock the computer's stones out and sit closest to the button after 4 ends.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| stone.png | 64x64 | Curling stone, top-down, tintable handle. |
| ice.png | 540x720 | Ice sheet with the house (rings) near the top, top-down. |

### Home Run Derby — `home-run/`
Ten pitches. Time your swing to the pitch: early pulls it, late pushes it, perfect sends it out of the park.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| batter.png | 120x160 | Batter, side view facing LEFT toward the pitcher. |
| ball.png | 24x24 | Baseball. |
| background.png | 800x500 | Full background, no characters or text. Ballpark from behind home plate. |

### Deep Cast — `deep-cast/`
Cast your line, wait for a bite and reel in fish without snapping the line. Rare fish fight harder and are worth more.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| fish-1.png | 96x48 | Common fish, side view facing RIGHT. |
| fish-2.png | 120x56 | Uncommon fish. |
| fish-3.png | 160x72 | Rare fish. |
| boat.png | 200x120 | Small boat with angler, side view. |
| background.png | 540x720 | Full background, no characters or text. Lake: sky top quarter, water below. |

## Racing (5)

### Lane Racer — `lane-racer/`
Weave through highway traffic at full speed. Change lanes, grab boosts and see how far you get before you clip a bumper.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| car.png | 64x112 | Player car, top-down, facing UP. |
| traffic-1.png | 64x112 | Traffic car, top-down, facing UP. |
| traffic-2.png | 72x140 | Van or truck, top-down, facing UP. |
| road.png | 540x720 | Road, top-down, tileable vertically, 4 lanes. |

### Turbo Road — `turbo-road/`
Retro into-the-screen racing. Hug the curves, overtake rivals and beat the checkpoint timer to keep going.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| car.png | 160x80 | Player car, seen from behind. |
| rival.png | 160x80 | Rival car, seen from behind, tintable. |
| sky.png | 800x250 | Sky and distant mountains strip. |

### Circuit Rush — `circuit-rush/`
Top-down racing on a twisting circuit against three computer drivers. Three laps; brake into the corners and take the racing line.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| car.png | 40x24 | Player car, top-down, facing RIGHT. |
| rival.png | 40x24 | Rival car, top-down, facing RIGHT, tintable. |
| grass.png | 64x64 | Grass tile (tileable). |

### River Dash — `river-dash/`
Steer a speedboat down a winding river. Dodge rocks and logs, hit the ramps and grab fuel before the tank runs dry.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| boat.png | 48x88 | Speedboat, top-down, facing UP. |
| rock.png | 64x64 | River rock, top-down. |
| log.png | 120x40 | Floating log, top-down. |
| fuel.png | 36x36 | Fuel can. |

### Slalom — `slalom/`
Carve down the mountain between the gates. Miss a gate and lose time; hit a tree and it's over. Speed builds the longer you go.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| skier.png | 48x56 | Skier, top-down/front view going DOWN. |
| tree.png | 64x80 | Pine tree. |
| flag.png | 24x48 | Gate flag, tintable (white/grey). |

## Puzzle (26)

### Sudoku — `sudoku/`
Fill the 9x9 grid so every row, column and box has the digits 1 to 9. Four difficulties, pencil marks, unlimited undo and a fresh puzzle every time.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Mine Field — `mine-field/`
Clear the field without touching a mine. Numbers tell you how many mines touch each square. The first click is always safe.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| mine.png | 48x48 | Mine. |
| flag.png | 48x48 | Flag. |

### Picture Logic — `picture-logic/`
Use the number clues on each row and column to fill in the grid and reveal a hidden picture. 5x5 to 15x15 puzzles.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Slide 15 — `slide-15/`
Slide the tiles back into order using the one empty space. Solve the 3x3, 4x4 or 5x5 board in as few moves as you can.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| picture.png | 600x600 | Optional picture mode image (any fun illustration). |

### Lights Out — `lights-out/`
Every tap flips a light and its four neighbours. Switch the whole board off. Levels get bigger and trickier.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| light-on.png | 96x96 | Lit tile/bulb. |
| light-off.png | 96x96 | Unlit tile/bulb. |

### Gem Swap — `gem-swap/`
Swap neighbouring gems to line up three or more. Match four for a line blast, five for a colour bomb. Beat the target before your moves run out.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| gem-1.png | 72x72 | Red gem. |
| gem-2.png | 72x72 | Orange gem. |
| gem-3.png | 72x72 | Yellow gem. |
| gem-4.png | 72x72 | Green gem. |
| gem-5.png | 72x72 | Blue gem. |
| gem-6.png | 72x72 | Purple gem. |
| background.png | 540x720 | Full background, no characters or text. Rich, dark backdrop. |

### Tile Pairs — `mahjong-pairs/`
A stacked pyramid of tiles. Match pairs of free tiles (nothing on top, one side open) until the board is clear.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tile.png | 56x72 | Blank tile face (ivory with edge); symbols are drawn by the game. |

### Memory Match — `memory-match/`
Flip two cards at a time and find every pair. Fewer flips, higher score. Three board sizes.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| card-back.png | 120x160 | Card back design. |
| face-1.png | 120x120 | Card face picture 1 (12 different friendly icons: animals, fruit, objects). |
| face-2.png | 120x120 | Card face picture 2 (12 different friendly icons: animals, fruit, objects). |
| face-3.png | 120x120 | Card face picture 3 (12 different friendly icons: animals, fruit, objects). |
| face-4.png | 120x120 | Card face picture 4 (12 different friendly icons: animals, fruit, objects). |
| face-5.png | 120x120 | Card face picture 5 (12 different friendly icons: animals, fruit, objects). |
| face-6.png | 120x120 | Card face picture 6 (12 different friendly icons: animals, fruit, objects). |
| face-7.png | 120x120 | Card face picture 7 (12 different friendly icons: animals, fruit, objects). |
| face-8.png | 120x120 | Card face picture 8 (12 different friendly icons: animals, fruit, objects). |
| face-9.png | 120x120 | Card face picture 9 (12 different friendly icons: animals, fruit, objects). |
| face-10.png | 120x120 | Card face picture 10 (12 different friendly icons: animals, fruit, objects). |
| face-11.png | 120x120 | Card face picture 11 (12 different friendly icons: animals, fruit, objects). |
| face-12.png | 120x120 | Card face picture 12 (12 different friendly icons: animals, fruit, objects). |

### Echo — `echo/`
Four coloured pads light up in a sequence. Repeat it. Each round adds one more step. How long a sequence can you remember?

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Color Link — `color-link/`
Connect matching coloured dots with pipes. Pipes can't cross, and every square on the board must be filled.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Pipe Twist — `pipe-twist/`
Rotate the pipe pieces until water flows from the source to every outlet. Boards grow from 4x4 to 8x8.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Box Push — `box-push/`
Push every crate onto a target in a warehouse maze. You can only push, never pull, so plan ahead. Undo any move.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| worker.png | 48x48 | Warehouse worker, top-down/front view. |
| box.png | 48x48 | Crate. |
| goal.png | 48x48 | Target marker on the floor. |
| wall.png | 48x48 | Wall block. |
| floor.png | 48x48 | Floor tile. |

### Block Fit — `block-fit/`
Drag pieces onto a 10x10 board. Fill a whole row or column to clear it. The game ends when none of your three pieces fit.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| block.png | 48x48 | Single block cell, tintable (white/grey). |

### Color Sort — `color-sort/`
Pour coloured layers between tubes until each tube holds one colour. You can only pour onto a matching colour or an empty tube.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tube.png | 80x240 | Empty glass tube, front view (the liquid is drawn by the game). |

### Peg Jump — `peg-jump/`
Jump pegs over each other to remove them. End with a single peg, ideally in the centre.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| peg.png | 48x48 | Peg, top-down. |
| board.png | 560x560 | Cross-shaped wooden peg board, top-down. |

### Fruit Merge — `fruit-merge/`
Drop fruit into the jar. Two identical fruits merge into the next bigger one. Keep the pile below the line and aim for the giant melon.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| fruit-1.png | 40x40 | Fruit 1 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-2.png | 52x52 | Fruit 2 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-3.png | 64x64 | Fruit 3 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-4.png | 76x76 | Fruit 4 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-5.png | 92x92 | Fruit 5 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-6.png | 108x108 | Fruit 6 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-7.png | 124x124 | Fruit 7 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-8.png | 144x144 | Fruit 8 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-9.png | 164x164 | Fruit 9 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-10.png | 188x188 | Fruit 10 of 11, smallest (berry) to biggest (melon), round silhouette. |
| fruit-11.png | 220x220 | Fruit 11 of 11, smallest (berry) to biggest (melon), round silhouette. |

### Calc Grid — `calc-grid/`
Fill the grid so each row and column has every number once, and each outlined cage makes its target with the given operation.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Maze Escape — `maze-escape/`
A new maze every level. Find the exit before the timer runs out. Mazes grow bigger as you go.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 32x32 | Player marker. |
| exit.png | 32x32 | Exit door / portal. |

### Code Break — `code-break/`
Crack a secret four-colour code in ten guesses. After each guess, pegs tell you how many colours are right and how many are in the right place.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Block Burst — `block-burst/`
Tap groups of two or more same-coloured blocks to burst them. Bigger groups score far more, and blocks fall and slide to fill the gaps.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| block.png | 48x48 | Block, tintable (white/grey). |

### Paint Path — `paint-path/`
Roll the paint roller through every square of the floor in one continuous path. You can't cross a painted square.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| roller.png | 48x48 | Paint roller, top-down. |

### Car Jam — `car-jam/`
Slide cars and trucks along their lanes to clear a path for the red car to drive out of the car park.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| hero-car.png | 96x48 | Red car, top-down, facing RIGHT. |
| car.png | 96x48 | Car, top-down, facing RIGHT, tintable (white/grey). |
| truck.png | 144x48 | Truck, top-down, facing RIGHT, tintable (white/grey). |

### Ice Slide — `ice-slide/`
On the ice you slide until something stops you. Bounce off rocks to reach the goal in as few moves as possible.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| slider.png | 48x48 | Penguin or player, top-down. |
| rock.png | 48x48 | Rock. |
| goal.png | 48x48 | Goal (hole in the ice / flag). |

### Jigsaw — `jigsaw/`
Classic jigsaw puzzles with real interlocking pieces. Choose 12, 24 or 48 pieces and snap them together.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| picture-1.png | 800x600 | Jigsaw picture 1: any bright scene (landscape). |
| picture-2.png | 800x600 | Jigsaw picture 2: animals. |
| picture-3.png | 800x600 | Jigsaw picture 3: city or space scene. |

### Untangle — `untangle/`
A web of crossing lines. Drag the dots until no two lines cross. Every level adds more dots.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Color Flood — `color-flood/`
Start in the top-left corner and change its colour to swallow the neighbours. Flood the whole board in the fewest moves.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

## Word (8)

### Five Letters — `five-letters/`
Guess the hidden five-letter word in six tries. Green means right letter, right spot; yellow means it's in the word somewhere. Play a new word any time.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Word Search — `word-search/`
Find every hidden word in the letter grid: across, down and diagonal, forwards and backwards. Themed lists every round.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Letter Guess — `letter-guess/`
Guess the word one letter at a time before all your balloons pop. Each round gets a category clue.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| balloon.png | 64x80 | Balloon, tintable (white/grey). |
| basket.png | 120x80 | Hot-air basket (the balloons hold it up). |

### Word Scramble — `word-scramble/`
Make as many words as you can from a handful of scrambled letters. Find the full word to unlock the next round.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tile.png | 62x70 | Blank letter tile (the letter is drawn by the game). |

### Letter Grid — `letter-grid/`
Find as many words as you can in a 5x5 grid of letters before the timer runs out. Chain neighbouring letters; longer words score much more.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Word Rain — `word-rain/`
Words fall from the sky. Type each one before it hits the ground. Speed and word length climb as you go.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| background.png | 540x720 | Full background, no characters or text. Rainy city sky. |

### Word Ladder — `word-ladder/`
Turn one word into another by changing one letter at a time, and every step must be a real word. Can you match the shortest ladder?

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Word Hive — `word-hive/`
Make words from seven letters in a honeycomb. Every word must use the centre letter. Find a word that uses all seven for a big bonus.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| hex.png | 104x104 | Honeycomb cell, flat top and bottom (letter drawn by the game). |
| hex-center.png | 104x104 | Centre honeycomb cell, highlighted. |

## Strategy & board (11)

### Four in a Row — `four-in-a-row/`
Drop discs into the grid and line up four before your opponent. Play the computer or a friend on the same screen.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| disc.png | 72x72 | Disc, tintable (white/grey). |

### Reversi — `reversi/`
Outflank your opponent's discs to flip them to your colour. Most discs when the board fills up wins. Play the computer or a friend.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| disc.png | 64x64 | Two-sided disc, tintable (white/grey). |
| board.png | 548x548 | 8x8 green board, grid edge to edge, with a thin rim. |

### Checkers — `checkers/`
Classic checkers with forced captures and kings. Play the computer or a friend.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| piece-red.png | 64x64 | Red piece, top-down. |
| piece-black.png | 64x64 | Dark piece, top-down. |
| king.png | 40x40 | Crown mark placed on kings. |
| board.png | 548x548 | 8x8 checkerboard, squares edge to edge, with a thin rim; top-left square light. |

### Chess — `chess/`
Full chess with castling, en passant and promotion. Play the computer at two levels or a friend on the same device.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| w-king.png | 80x80 | White king. |
| b-king.png | 80x80 | Black king. |
| w-queen.png | 80x80 | White queen. |
| b-queen.png | 80x80 | Black queen. |
| w-rook.png | 80x80 | White rook. |
| b-rook.png | 80x80 | Black rook. |
| w-bishop.png | 80x80 | White bishop. |
| b-bishop.png | 80x80 | Black bishop. |
| w-knight.png | 80x80 | White knight. |
| b-knight.png | 80x80 | Black knight. |
| w-pawn.png | 80x80 | White pawn. |
| b-pawn.png | 80x80 | Black pawn. |

### Mancala — `mancala/`
Sow stones around the board, land in your store for an extra turn and capture your opponent's stones. Most stones wins.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| board.png | 720x320 | Wooden mancala board, 2x6 pits and two stores. |
| stone.png | 24x24 | Stone/gem, tintable. |

### Five in a Row — `five-in-a-row/`
Place stones on a big grid and get five in a line before your opponent. Easy to learn, deep to master.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| stone-black.png | 40x40 | Black stone. |
| stone-white.png | 40x40 | White stone. |

### Fleet Strike — `fleet-strike/`
Place your fleet, then take turns firing at the enemy's hidden grid. Sink all five ships first.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| ship-2.png | 96x48 | Ship 2 cells long, top-down. |
| ship-3.png | 144x48 | Ship 3 cells. |
| ship-4.png | 192x48 | Ship 4 cells. |
| ship-5.png | 240x48 | Ship 5 cells. |
| water.png | 64x64 | Water tile. |

### Dots and Boxes — `dots-boxes/`
Take turns drawing lines between dots. Complete a box to claim it and go again. Most boxes wins.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Ultimate Tic-Tac-Toe — `ultimate-ttt/`
Nine boards in one. Where you play inside a small board sends your opponent to that board. Win three small boards in a row.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

### Tower Guard — `tower-guard/`
Build towers along the path to stop 30 waves of invaders. Upgrade wisely, mix arrow, cannon and frost towers, and don't let anything through.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tower-arrow.png | 64x64 | Arrow tower, top-down. |
| tower-cannon.png | 64x64 | Cannon tower, top-down. |
| tower-frost.png | 64x64 | Frost tower, top-down. |
| enemy-1.png | 40x40 | Small invader, top-down. |
| enemy-2.png | 48x48 | Armoured invader, top-down. |
| enemy-3.png | 72x72 | Boss invader, top-down. |
| map.png | 800x600 | Grass map; the path is drawn by the game. |

### Hex Link — `hex-link/`
Connect your two sides of the diamond board before your opponent connects theirs. There are no draws in this game.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(no other art)_ | | This game is pure shapes and colour by design; only the thumbnail is needed. |

## Card (6)

### Solitaire — `solitaire/`
Classic patience: build the four foundations from Ace to King. Draw 1 or draw 3, unlimited undo and automatic finishing.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face with rounded corners — deliver once in `_shared/`. |

### FreeCell — `freecell/`
Nearly every deal can be won. Use four free cells to shuffle cards around and build up the foundations by suit.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face — deliver once in `_shared/`. |

### Spider Solitaire — `spider/`
Build runs from King down to Ace in the same suit to clear them. One, two or four suits.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face — deliver once in `_shared/`. |

### Pyramid Solitaire — `pyramid/`
Clear the pyramid by pairing cards that add up to 13. Kings go on their own.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face — deliver once in `_shared/`. |

### Golf Solitaire — `golf-solitaire/`
Clear the seven columns by playing cards one higher or lower than the top of the pile. Chains score big.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face — deliver once in `_shared/`. |

### Hearts — `hearts/`
Four-player Hearts against three computer players. Pass three cards, avoid hearts and the Queen of Spades, or shoot the moon.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| _(shared)_ card-back.png | 120x168 | Card back — deliver once in `_shared/`. |
| _(shared)_ card-front.png | 120x168 | Blank card face — deliver once in `_shared/`. |

## .io-style (vs computer players) (5)

### Worm Arena — `worm-arena/`
Slither around a big arena against computer worms. Eat glowing food to grow, cut others off to make them crash, then eat what they leave.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| head.png | 48x48 | Worm head, top-down, facing RIGHT, tintable (white/grey). |
| floor.png | 256x256 | Arena floor tile (tileable). |

### Territory — `territory/`
Leave your zone to draw a trail, then return to claim everything inside it. Cut a rival's trail to knock them out; don't let them cut yours.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| player.png | 40x40 | Player block, top-down, white/grey so it can be tinted for rivals. |

### Cell Eat — `cell-eat/`
You're a cell in a petri dish full of computer cells. Eat smaller cells to grow, split to catch them, and run from anything bigger.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| floor.png | 256x256 | Petri-dish grid tile (tileable). |

### Tank Arena — `tank-arena/`
Battle computer tanks in a walled arena. Grab repair kits, survive growing waves and rack up kills.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| tank.png | 64x64 | Tank body only (no turret), top-down, facing RIGHT, white/grey so it can be tinted. |
| floor.png | 256x256 | Arena floor tile (tileable). |

### Gravity Hole — `gravity-hole/`
You're a hole in the ground. Swallow cones, benches, cars and buildings to grow bigger than the computer holes before the two-minute timer ends.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| item-1.png | 32x32 | Small object (cone). |
| item-2.png | 48x48 | Bench, top-down. |
| item-3.png | 64x96 | Car, top-down. |
| item-4.png | 120x120 | Building, top-down. |
| floor.png | 256x256 | Street/park tile, top-down (tileable). |

## Idle & tycoon (3)

### Gem Miner — `gem-miner/`
Tap the rock to mine gems, then hire drills, carts and excavators that mine for you, even while you're away. Prestige to mine faster forever.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| rock.png | 240x240 | Big gem-studded rock. |
| drill.png | 64x64 | Drill icon. |
| cart.png | 64x64 | Mine cart icon. |
| excavator.png | 64x64 | Excavator icon. |
| background.png | 540x720 | Full background, no characters or text. Mine cave. |

### Tiny Farm — `tiny-farm/`
Plant crops, wait for them to grow, harvest and sell. Unlock more plots, and hire farmhands to harvest automatically.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| plot.png | 96x96 | Tilled soil plot. |
| crop-1.png | 80x80 | Wheat, fully grown. |
| crop-2.png | 80x80 | Carrot, fully grown. |
| crop-3.png | 80x80 | Corn, fully grown. |
| crop-4.png | 80x80 | Pumpkin, fully grown. |
| sprout.png | 64x64 | Small sprout (growing stage). |
| background.png | 540x720 | Full background, no characters or text. Farmyard. |

### Lemon Stand — `lemon-stand/`
Run a lemonade stand. Set the price, keep lemonade stocked, watch the weather and upgrade your stand.

| File | Size | What to draw |
|---|---|---|
| thumbnail.png | 1024x768 | Cover image for the game card. |
| stand.png | 240x200 | Lemonade stand, front view. |
| customer.png | 64x96 | Customer, front view (tintable clothes). |
| background.png | 540x720 | Full background, no characters or text. Sunny street. |
