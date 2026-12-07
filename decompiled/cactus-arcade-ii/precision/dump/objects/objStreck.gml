// object objStreck (index 14)
// sprite: sprStreck
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=300
active=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if global.type=0
{
if life>0 life-=1 else
{
if image_xscale>0 image_xscale-=0.1 else instance_destroy()
}
image_alpha=0.8+random(0.2)
}
else
{
if !instance_exists(player) exit
if player.myland=0 active=1
if active=1
{
if player.x>x-4 and player.y<200 instance_destroy()
}
}
// --- end code ---
