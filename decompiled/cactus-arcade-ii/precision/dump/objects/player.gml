// object player (index 0)
// sprite: sprite0
// mask: player_mask
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
y=-24
image_speed=0
gravity_direction=270
my_gravity=0.15
start_x=x
streckreload=3
myland=0
wait=200
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
background_x[0]-=1
background_x[1]-=2
background_x[2]=view_xview[0]/2
if hspeed>0.01 hspeed-=0.01
if hspeed<-0.01 hspeed+=0.01
if hspeed<0.01 and hspeed>-0.01 hspeed=0
if place_free(x,y+1) {image_index=3 gravity=my_gravity} else {gravity=0 if hspeed=0 and sprite_index=sprite0 image_index=0}
if hspeed=0 {
if wait>0 wait-=1 else {if gravity=0 and vspeed=0 {if sprite_index=sprite0 image_index=0 sprite_index=sprite17 image_speed=0.2}}
if sprite_index=sprite0 image_speed=0
} else {sprite_index=sprite0 if hspeed/12<0.1 image_speed=0.15 else image_speed=hspeed/6}
if y>room_height {myland=0 streckreload=3 hspeed=0 vspeed=0 if x>room_width-180 x=room_width-184 if view_xview[0]>0 x-=4 else {x=start_x y=-24 image_xscale=1 my_gravity=0.15 with beer_bottle instance_destroy() sound_play(beer_spawn_snd) with beer_spawn {visible=1 image_speed=0.15+random(0.1)}}}
if place_free(x+hspeed,y) nothing=1 else {hspeed=0 move_contact_solid(direction,speed) hspeed=0 if hspeed>0 sound_volume(hit_wall,0.9+(hspeed/10)) else sound_volume(hit_wall,0.9-(hspeed/10)) if y<200 sound_play(hit_wall)}
if myland=0 exit
if streckreload>0 streckreload-=speed*0.2 else {streckreload=2 my_id=instance_create(x,y+16,objStreck) my_id.image_angle=direction}
// --- end code ---

// ===== EVENT: collision with beer_bottle (type=4, subtype=7) =====
// --- code action ---
with other instance_destroy()
my_gravity+=0.04
sound_play(beer_get)
// --- end code ---

// ===== EVENT: collision with ladder (type=4, subtype=6) =====
// --- code action ---
if instance_number(beer_bottle)=0 {instance_destroy() instance_create(x,y,climb_down)}
// --- end code ---

// ===== EVENT: collision with house_parent (type=4, subtype=3) =====
// --- code action ---
myland=1
if y<200 
{
if vspeed>1.5 sound_play(land) y=round(y) x=round(x) //else exit
move_contact_solid(direction,speed)
vspeed=0
}
else
y=500
if !place_free(x,y+1)
{
my_id=instance_create(x,y+29,smoke) my_id.hspeed=-1 my_id=instance_create(x,y+29,smoke) my_id.image_xscale=-1 my_id.hspeed=1 
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if instance_exists(title) exit
if !place_free(x,y+1) 
{
hspeed+=0.1
image_xscale=1
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if instance_exists(title) exit
if !place_free(x,y+1) 
{
hspeed-=0.1
image_xscale=-1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,1,0,global.mixcolor,1)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(title) exit
if !place_free(x,y+1) and abs(hspeed)>0 {vspeed=-1-(abs(hspeed*0.75)) sound_volume(jump,0.5+hspeed/4) sound_play(jump) my_id=instance_create(x,y+29,smoke) my_id.hspeed=-1 my_id=instance_create(x,y+29,smoke) my_id.image_xscale=-1 my_id.hspeed=1 }
// --- end code ---
