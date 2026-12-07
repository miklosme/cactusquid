// object object22 (index 22)
// sprite: sprite14
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
my_dir=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
my_dir+=2
direction+=1
image_alpha=0.5+random(0.5)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
with other instance_destroy()
if reload=1 exit
alarm[0]=25
reload=1
repeat 2
{
my_bullet=instance_create(x,y,enemy_bullet)
my_bullet.direction=direction
my_bullet.speed=6
direction+=180
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(1)
draw_set_color(c_black)
draw_circle(x,y+lengthdir_y(1,my_dir),16,0)
draw_set_alpha(0.5+random(0.5))
if global.colors=1 draw_set_color(c_red) else draw_set_color(global.color)
draw_circle(x,y+lengthdir_y(1,my_dir),16,1)
repeat 2
{
draw_circle(x+lengthdir_x(10,direction),y+lengthdir_y(10,direction)+lengthdir_y(1,my_dir),3,1)
direction+=180
}
draw_set_alpha(1)
// --- end code ---
