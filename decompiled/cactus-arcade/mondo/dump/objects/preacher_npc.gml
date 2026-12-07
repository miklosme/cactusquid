// object preacher_npc (index 66)
// sprite: sprite0
// mask: sprite0
// parent: npc
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
spr1=preacher1
spr2=preacher2
spr3=preacher3
image_speed=0.2
sprite_index=spr1
reload=0
line[0]="DON'T SAY YOU DON'T#KNOW THIS WAS COMING..."
line[1]="I WILL CURE YOU,#CANCER!"
lines=1
text=0
shot=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=spr2
{
if reload>0 reload-=1 else {if text<lines {text+=1 reload+=220} else {image_index=1 sprite_index=spr3 sound_stop(speech)}}
}
if sprite_index=spr3
{
if image_index>=14 and shot=0 {shot=1 sound_play(gunshot) player.dead=1}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=preacher3 image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_camera()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if point_distance(x,y,player.x,player.y)<10 and text=0 {if sprite_index=spr1 {sound_play(speech) sprite_index=spr2 reload=220}}
// --- end code ---
