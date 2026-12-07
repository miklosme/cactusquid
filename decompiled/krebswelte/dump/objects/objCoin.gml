// object objCoin (index 25)
// sprite: sprCoin
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.05
image_index=random(100)
image_speed=0.1+random(0.1)
value=round(400*random(10+global.seed*0.2))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>1 speed=1
if place_free(x,y+1) gravity=0.05 else gravity=0
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
if speed>0 exit
sound_play(sndpickup)
global.money+=value
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed)
if place_free(x,y+1) move_bounce_solid(0) else {speed=0 gravity=0}
// --- end code ---
