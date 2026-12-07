// object objNpc (index 0)
// sprite: sprNpcHeads
// mask: mskPlayer
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
legs=floor(random(6))*2
head=floor(random(21))
torso=floor(random(6))*2
image_blend=make_color_hsv(random(255),60+random(100),60+random(100))
//if round(random(1)) hspeed=-0.5-random(0.5)
image_xscale=1
image_yscale=1
if round(random(1)) {image_xscale=-1 hspeed=abs(hspeed)}
alarm[0]=30+random(100)
sprite_index=create_npc_sprite(head,torso,legs)
image_speed=0
if room=GamePlay line=round(random(global.i))
amount=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if round(random(10))=2 and hspeed=0 {hspeed=-0.5+round(random(1)) alarm[0]=30+random(60)} else {alarm[0]=100+random(30) hspeed=0 image_speed=0 image_index=0}
image_xscale=-1+round(random(1))*2
if hspeed<0 image_xscale=1 
if hspeed>0 image_xscale=-1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0 {image_speed=abs(hspeed)*0.1 if place_free(x+hspeed*10,y+1) or (!place_free(x+hspeed,y)) {hspeed=0 image_speed=0 image_index=0}}
if !instance_exists(objPlayer) exit
if place_meeting(x,y,objPlayer) {if amount<1 amount+=0.02} else {if amount>0.05 amount-=0.05 else amount=0}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
/*draw_sprite_ext(sprNpcHeads,head,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcBodies,torso+index,x,y-index,image_xscale,image_yscale,0,color,1)
draw_sprite_ext(sprNpcLegs,legs+index,x,y-index,image_xscale,image_yscale,0,color,1)*/
// --- end code ---
