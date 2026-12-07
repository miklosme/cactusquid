// object editor (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
parts=0
beams=0
waypoints=0
d3d_start()
d3d_set_lighting(1)
d3d_set_perspective(1)
d3d_set_culling(1)
draw_x=0
draw_y=0
shake=0
mode=0
my_enemy=instance_create(160,120,edit_enemy)
previous=0
create_mode_model()
my_id=instance_create(54,149,slice)
my_id.title="Model1"
my_id.mode=0
my_id=instance_create(144,149,slice)
my_id.title="Model2"
my_id.mode=1
my_id=instance_create(234,149,slice)
my_id.title="Bullet1"
my_id.mode=2
my_id=instance_create(324,149,slice)
my_id.title="Bullet2"
my_id.mode=3
my_id=instance_create(414,149,slice)
my_id.title="Move/Misc"
my_id.mode=4

my_id=instance_create(504,149,slice)
my_id.title="Load/Save"
my_id.mode=5
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(ord('Z'))
{
with my_enemy
{
if current>-1
{
zpos[current]-=0.2
}
}
exit
}

if keyboard_check(ord('X')) or keyboard_check(ord('C')) or keyboard_check(ord('A')) or keyboard_check(ord('S')) or keyboard_check(ord('D')) or keyboard_check(vk_control)
{
exit
}

with my_enemy
{
if current>-1
{
ypos[current]+=0.2
}
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(vk_control)
{
exit
}


if keyboard_check(ord('Z'))
{
with my_enemy
{
if current>-1
{
if angle[current]<360 angle[current]+=1
}
}
exit
}

if keyboard_check(ord('X'))
{
with my_enemy
{
if current>-1
{
if xangle[current]<360 xangle[current]+=1
}
}
exit
}

if keyboard_check(ord('C'))
{
with my_enemy
{
if current>-1
{
if yangle[current]<360 yangle[current]+=1
}
}
exit
}

if keyboard_check(ord('A'))
{
with my_enemy
{
if current>-1
{
if ysize[current]<64 ysize[current]+=0.5
}
}
exit
}

if keyboard_check(ord('S'))
{
with my_enemy
{
if current>-1
{
if xsize[current]<64 xsize[current]+=0.5
}
}
exit
}

if keyboard_check(ord('D'))
{
with my_enemy
{
if current>-1
{
if zsize[current]<24 zsize[current]+=0.5
}
}
exit
}



with my_enemy
{
if current>-1
{
if xpos[current]<100 xpos[current]+=0.2
}
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(ord('Z'))
{
with my_enemy
{
if current>-1
{
if zpos[current]<8 zpos[current]+=0.2
}
}
exit
}

if keyboard_check(ord('X')) or keyboard_check(ord('C')) or keyboard_check(ord('A')) or keyboard_check(ord('S')) or keyboard_check(ord('D')) or keyboard_check(vk_control)
{
exit
}

with my_enemy
{
if current>-1
{
ypos[current]-=0.2
}
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(vk_control)
{
exit
}


if keyboard_check(ord('Z'))
{
with my_enemy
{
if current>-1
{
if angle[current]>0 angle[current]-=1
}
}
exit
}

if keyboard_check(ord('X'))
{
with my_enemy
{
if current>-1
{
if xangle[current]>0 xangle[current]-=1
}
}
exit
}

if keyboard_check(ord('C'))
{
with my_enemy
{
if current>-1
{
if yangle[current]>0 yangle[current]-=1
}
}
exit
}

if keyboard_check(ord('A'))
{
with my_enemy
{
if current>-1
{
if ysize[current]>0.5 ysize[current]-=0.5
}
}
exit
}

if keyboard_check(ord('S'))
{
with my_enemy
{
if current>-1
{
if xsize[current]>0.5 xsize[current]-=0.5
}
}
exit
}

if keyboard_check(ord('D'))
{
with my_enemy
{
if current>-1
{
if zsize[current]>0.5 zsize[current]-=0.5
}
}
exit
}


with my_enemy
{
if current>-1
{
if xpos[current]>0 xpos[current]-=0.2 else xpos[current]=0
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_projection(160+draw_x+(-shake*0.5+random(shake)),160+draw_y+(-shake*0.5+random(shake)),300,160,130,0,0,0,1)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
// --- end code ---

// ===== EVENT: keypress F6 (type=9, subtype=117) =====
// --- code action ---
load_enemy()
// --- end code ---

// ===== EVENT: keypress F5 (type=9, subtype=116) =====
// --- code action ---
with edit_enemy save_enemy()
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if mode<3 mode+=1 else mode=0
with meter instance_destroy()
with checkbutton instance_destroy()
with selectbutton instance_destroy()
with numberdisplay instance_destroy()
with button instance_destroy()


if mode=0 create_mode_model()
if mode=1 create_mode_bullet()
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(vk_control)
{
with my_enemy
{
if current>-1
{
if current<parts-1 current+=1
}
}
exit
}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if mode>0 exit 
if keyboard_check(vk_control)
{
with my_enemy
{
if current>-1
{
if current>0 current-=1
}
}
exit
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
with my_enemy
{
if current>-1
{
if type[current]<4 type[current]+=1 else type[current]=0
}
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
create_piece()
// --- end code ---
