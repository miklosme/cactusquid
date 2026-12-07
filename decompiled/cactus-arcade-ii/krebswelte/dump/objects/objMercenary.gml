// object objMercenary (index 27)
// sprite: sprMercenary
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
amount=0
price=round(500+random(global.seed*500))
taken=0
image_index=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y,objPlayer) {if amount<1 amount+=0.02} else {if amount>0.05 amount-=0.05 else amount=0}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,y,objPlayer)
{
if global.money>price and taken=0
{
sound_play(sndmercenary)
global.money-=price
taken=1
image_speed=0.2
add_player()
}
}
// --- end code ---
