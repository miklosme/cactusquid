// object pu (index 8)
// sprite: sprite10
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
action_set_vspeed(2, /*relative=*/0);
// --- code action ---
type=floor(random(7))
if instance_number(object_index)>1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=14) =====
// --- code action ---
gameplay.gamescore+=250
if type<2
{
repeat 32
{
instance_create(player.x,player.y,missile)
gameplay.bounce=1200
}
}
if type=2 or type=3
{
player.target=1200
}
if type=4 or type=5
{
gameplay.homing=1200
}
if type=6
{
gameplay.time_slow=600
}
sound_play(upgradesound)
instance_destroy()
// --- end code ---
