// object pong_start (index 37)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start_y=352
walls=0
start_x=32
start=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
ball.direction=270
ball.speed=4
sound_play(hit)
sound_play(shoot)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(0,start_y,wall)
if walls<5 {walls+=1 alarm[0]=20 start_y+=32 sound_play(door_appear)} else start=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if player.x>120 and start=0 {start=1 alarm[0]=10}
if start=2
{
if !instance_exists(water)
{
repeat 23
{
instance_create(start_x,528,water)
start_x+=32
alarm[1]=100
}
start=3
}
}
if start=3 and !instance_exists(ball)
{
with water 
{
if y<528 y+=4 else instance_destroy()
}
}
image_alpha=0.25+random(0.5)
// --- end code ---
