# rat

```
<:3 )~~~~
```

5 short dry drum sounds and 12 patterns, 165 bpm

## strudel

1. go to [strudel.cc](https://strudel.cc/), then sounds > import-sounds > import sounds folder
2. pick the whole `samples` folder. `rat_bd`, `rat_sd`, `rat_hh`, `rat_oh` and `rat_rim` should show up under user
3. paste one of the txt files and play

- `01_start.txt` is the simple one, start here. put `//` in front of a line to mute it
- `02_rat03.txt` is pattern 03 written out, one row per bar
- `03_switch.txt` has all 12 patterns, change `number` (0 to 11). 0 and 11 have no kick
- `04_midi_out.txt` sends pattern 03 to ableton (see below)

in 02, change `$:` to `_$:` to mute a line. in 03, set a drum to 0 at the top

or just write your own:

```js
s("bd hh sd [hh rim]").bank("rat")
```

## synth version

the samples came from python formulas. this is the same formulas in javascript

paste all of `synth/strudel/rat_live.txt` into strudel and play, then change the pattern at the bottom

```js
s("ratxhh*8")
  .ratmaterial(.7)
  .rattension(".4 .6 .5 .7")
  .ratdecay(.35)
  .ratvariation(.2)
```

|||
| --- | --- |
| `ratmaterial` | texture and noise colour |
| `rattension` | low to high |
| `ratdecay` | short to long |
| `ratvariation` | how different each hit is |
|||

all go from 0 to 1. variation starts at 0, the rest at 0.5

or use `synth/strudel/rat_sliders.txt` instead, it has a slider for each one at the bottom. they show up after you press play

sounds are `ratxbd`, `ratxsd`, `ratxhh`, `ratxoh` and `ratxtick` (same as `rat_rim`)

to just click around and hear them, download the folder and open `synth/examples/audition.html`

to change the code, edit `synth/engine.js` and run `python3 synth/strudel/build.py`. it also updates `strudel-ableton/strudel-site.js`, but the `.amxd` keeps its own copy. to update that, open it in max and freeze it again


## ableton

put the samples in a drum rack like this

```
C1   rat_bd
C#1  rat_rim
D1   rat_sd
F#1  rat_hh
A#1  rat_oh
```

then drop anything from `midi` on that track and set the tempo to 165
if you want the closed hat to cut off the open one, put both in the same choke group

## strudel > ableton live

two ways to do this

### with sound

put `strudel-ableton/strudel-site.amxd` on a midi track. strudel.cc opens inside live, with the synth already loaded. the sound goes straight to the track and it follows live's tempo

drag it into live. if you open it in max on its own it can't find the tempo

you need to have max for live, live 12.2 or later

[strudel](https://strudel.cc/) is made by the strudel community (AGPL-3.0). this device just opens their site, it's not an official one

### only midi

this plays your drum rack from strudel in the browser. you won't hear anything from the browser, that's normal

1. on mac, open Audio MIDI Setup and turn on the IAC driver
2. in ableton's midi settings, turn on Track for the IAC input
3. on the drum rack track, set MIDI From to IAC and Monitor to In
4. run `04_midi_out.txt` and allow midi in the browser

if nothing plays, check `port` in the code. my mac is in korean, so it only worked after i changed it to the korean name. the strudel console shows the right one after `available:`

tempo doesn't sync here, so set it yourself if you're recording

i only tested these on mac
