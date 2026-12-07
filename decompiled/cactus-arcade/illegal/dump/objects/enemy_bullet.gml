// object enemy_bullet (index 23)
// sprite: sprite15
// mask: sprite2
// parent: enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color else image_blend=c_yellow
life=200
if !sound_isplaying(enemy_shoot) sound_play(enemy_shoot)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
image_angle+=10
if life<21 {if life>0 life-=1 else instance_destroy() image_xscale=life/20 image_yscale=image_xscale}
// --- end code ---

// ===== EVENT: collision with barrier_door (type=4, subtype=28) =====
// --- code action ---
if other.image_alpha<0.5 exit else {move_bounce_all(1) sound_play(shoot_bounce)}
if life>20 life=20
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
action_bounce(1, 0);
// --- code action ---
if life>20 life=20
sound_play(shoot_bounce)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
action_kill_object();
