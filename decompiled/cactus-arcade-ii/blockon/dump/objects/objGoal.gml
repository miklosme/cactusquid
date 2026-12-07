// object objGoal (index 2)
// sprite: sprGoal
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.1)
image_index=random(10)
image_yscale=0
start=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
test=0
with objPickUp 
{
if visible=1 objGoal.test=1
}
if test=0 sprite_index=sprGoal else sprite_index=sprGoalClosed
if start=0
{
if image_yscale<1 image_yscale+=0.02 else start=1
}
// --- end code ---

// ===== EVENT: collision with objHazard (type=4, subtype=8) =====
// --- code action ---
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=4) =====
// --- code action ---
if sprite_index=sprGoal
{
with other instance_destroy()
objEditor.on=2
sound_play(theend)
}
// --- end code ---
