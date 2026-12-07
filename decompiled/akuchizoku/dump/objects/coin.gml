// object coin (index 118)
// sprite: pickup_coin
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1+random(0.5)
image_index=random(3)
image_xscale=4
image_yscale=4
friction=0.1
life=100+random(20)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player_obj)
{
if point_distance(x,y,player_obj.x,player_obj.y)<200
{
friction=0
speed=10
direction=point_direction(x,y,player_obj.x,player_obj.y)
exit
}
else {friction=0.1 x-=2}
}
else {friction=0.1 x-=2}
if life>0 life-=1 else {instance_create(x,y,blip) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with player_obj (type=4, subtype=48) =====
// --- code action ---
//global.score+=100
instance_destroy()
instance_create(x,y,blip)
sound_play(pickupsnd)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
