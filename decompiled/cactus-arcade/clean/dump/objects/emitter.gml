// object emitter (index 45)
// sprite: -1
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
my_reload=20
my_path=choose(loop_right,loop_left,dive_left,dive_right,snabel_exright,snabel_exleft,cross_left,cross_right)
enemies=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else
{
reload=my_reload
my_id=instance_create(x,y,small_drone)
my_id.target=id
with my_id
{
path_start(target.my_path,5,0,1)
}
if enemies>0 enemies-=1 else {instance_destroy()}
}
// --- end code ---
