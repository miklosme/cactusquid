// object selectbutton (index 35)
// sprite: selectbutton_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_string="nothing"
index=1
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if display_mouse_get_x()>=x and display_mouse_get_x()<=x+15 and display_mouse_get_y()-70>=y and display_mouse_get_y()-70<=y+15
{

if index=1
{

if editor.mode=0
{
with editor.my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
}

if editor.mode=1
{
with editor.my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
}

if editor.mode=2
{
with editor.my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
}

if editor.mode=3
{
with editor.my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
}

if editor.mode=4
{
with editor.my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
}

}

if index=2
{

if editor.mode=0 or editor.mode=1
{
with editor.my_enemy
{
if current>-1
{
if current<parts-1 current+=1
}
}
}

if editor.mode=2
{
with editor.my_enemy
{
if current>-1
{
if current<beams-1 current+=1
}
}
}

if editor.mode=4
{
with editor.my_enemy
{
if current>-1
{
if current<waypoints-1 current+=1
}
}
}

}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,index,x,y)
// --- end code ---
