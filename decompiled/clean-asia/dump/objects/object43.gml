// object object43 (index 46)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
my_reload=15
my_path=snabel_exright
enemies=100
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
path_start(target.my_path,4,0,1)
}
if enemies>0 enemies-=1 else instance_destroy()
}
// --- end code ---
