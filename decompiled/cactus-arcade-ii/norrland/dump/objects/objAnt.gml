// object objAnt (index 114)
// sprite: sprAnts
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3+random(1)
image_yscale=3+random(1)
image_blend=c_maroon
if x<240 hspeed=image_xscale
if x>240 hspeed=-image_xscale
image_xscale=image_xscale*sign(hspeed)
if image_xscale=0 image_xscale=1
image_speed=0.25
// --- end code ---

// ===== EVENT: collision with objPee (type=4, subtype=113) =====
// --- code action ---
if other.image_index+other.image_speed=0 and sprite_index=sprAnts {
speed=0
sound_play(sndAnt)
sprite_index=sprAntsDead
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<0 and hspeed<0 instance_destroy()
if x>room_width and hspeed>0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---
