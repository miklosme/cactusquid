// object bosseditor_lvl3 (index 165)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_spr=smallboss_spr1
my_obj=lturret
mode=0
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
if mode=0
{
my_id=instance_create(round(mouse_x*0.25)*4,round(mouse_y*0.25)*4,smallboss_edit)
my_id.sprite_index=my_spr
}
if mode=1
{
my_id=instance_create(round(mouse_x*0.25)*4,round(mouse_y*0.25)*4,my_obj)
}
if mode=2
{
my_id=instance_create(round(mouse_x*0.25)*4,round(mouse_y*0.25)*4,lvl3core)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(my_spr,0,round(mouse_x*0.25)*4,round(mouse_y*0.25)*4,4,4,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if mode=1
{
if my_obj=lturret {my_obj=mgturret my_spr=turret_mgspr exit}
if my_obj=mgturret {my_obj=mpturret my_spr=turret_mpspr exit}
if my_obj=mpturret {my_obj=mirturret my_spr=turret_mirspr exit}
if my_obj=mirturret {my_obj=lrotturret my_spr=turret_lrotspr exit}
if my_obj=lrotturret {my_obj=sgturret my_spr=turret_sgspr exit}
if my_obj=sgturret {my_obj=rotturret my_spr=turret_rotspr exit}
if my_obj=rotturret {my_obj=lturret my_spr=turret_lspr exit}
}
if mode=0
{
if my_spr=smallboss_spr1 {my_spr=smallboss_spr2 exit}
if my_spr=smallboss_spr2 {my_spr=smallboss_spr3 exit}
if my_spr=smallboss_spr3 {my_spr=bigboss_spr1 exit}
if my_spr=bigboss_spr1 {my_spr=bigboss_spr2 exit}
if my_spr=bigboss_spr2 {my_spr=smallboss_spr1 exit}
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if !instance_exists(lvl3core)
instance_create(round(mouse_x*0.25)*4,round(mouse_y*0.25)*4,lvl3core)
// --- end code ---

// ===== EVENT: keypress shift (type=9, subtype=16) =====
// --- code action ---
if mode<2 mode+=1 else mode=0
if mode=1 {my_obj=lturret my_spr=turret_lspr}
if mode=0 {my_spr=smallboss_spr1}
if mode=2 {my_spr=skl1}
// --- end code ---
