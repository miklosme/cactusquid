// object objCrate (index 20)
// sprite: sprCrate
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_angle=random(360)
image_speed=0.2
gravity=0.4
smoked=2
// --- end code ---

// ===== EVENT: collision with objWolf (type=4, subtype=17) =====
// --- code action ---
if other.hurt>0 exit
if limit-28=other.y+64 {
if other.life=0 {global.deathcause=0 game_over() room=rmGameOver exit}
other.life-=1
sound_play(sndCrate)
other.hurt=30
instance_destroy()
repeat (12) {
my_id=instance_create(x,y,objSplinter)
my_id.direction=random(360)
my_id.image_xscale*=2
my_id.image_yscale*=2
my_id.speed=4+random(8)
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
depth=100-(limit+32)
image_angle+=8
if y>limit {
if smoked>0 {
smoked-=1
my_id=instance_create(x-24,y+32,objSmoke)
my_id.direction=180-random(20)
my_id.speed=6+random(2)
my_id.image_angle=my_id.direction
my_id.image_speed=0.5
my_id.image_blend=make_color_hsv(15,100,200)
my_id=instance_create(x+24,y+32,objSmoke)
my_id.direction=random(20)
my_id.speed=random(2)
my_id.image_angle=my_id.direction
my_id.image_speed=0.5
my_id.image_blend=make_color_hsv(15,100,200)
}
vspeed=-abs(vspeed)*0.9
y=limit

}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
