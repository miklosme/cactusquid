// object upgrade (index 9)
// sprite: sprite9
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=1+random(2)
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=14) =====
// --- code action ---
gameplay.gamescore+=500
gameplay.ulevel+=1
sound_play(upgradesound)
instance_destroy()
if player.powerup=0
{
if player.bullets<500 player.bullets+=100
else player.powerup+=1
player.mag=player.bullets
exit
}
if player.powerup=1
{
if player.bullets<2000 player.bullets+=250
else player.powerup+=1
player.mag=player.bullets
exit
}
if player.powerup=2
{
if player.bullets<5000 player.bullets+=500
player.mag=player.bullets
}
// --- end code ---
