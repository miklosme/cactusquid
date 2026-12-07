// object leveleditor (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=sprBlock
mask_index=mask16x16
sel[0]=sprBlock
sel[1]=sprTankLeft
sel[2]=sprTankRight
sel[3]=sprTankUp
sel[4]=sprTankDown
sel[5]=sprCastle
sel[6]=sprBarracks
sel[7]=sprFactory
sel[8]=sprCarFactory
sel[9]=sprEnemySoldier
sel[10]=sprPlayerCheer
i=0
start_x=100
repeat (11)
{
my_id=instance_create(start_x,304+sprite_get_yoffset(sel[i]),entityselection)
my_id.sprite_index=sel[i]
start_x+=sprite_get_width(sel[i])+32
i+=1
}
image_speed=0
screen_width=display_get_width()
screen_height=display_get_height()
ratio=1280/screen_width
base_y=-(screen_height-(640*ratio))*0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
x=display_mouse_get_x()*0.5*ratio
y=display_mouse_get_y()*0.5*ratio+base_y
x=floor(x*(1/8))*8+sprite_get_xoffset(sprite_index)
y=floor(y*(1/8))*8+sprite_get_yoffset(sprite_index)
if y<16 y=16
if y>288 y=288
if !place_free(x,y) image_blend=c_maroon else image_blend=c_green

if sprite_width<=8 mask_index=mask8x8 else mask_index=mask16x16
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
with all {if place_meeting(x,y,leveleditor) instance_destroy()}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
prevx=x
prevy=y
x=display_mouse_get_x()*0.5*ratio
y=display_mouse_get_y()*0.5*ratio+base_y
with entityselection {if place_meeting(x,y,leveleditor) leveleditor.sprite_index=sprite_index}
x=prevx
y=prevy
if y>=288 or y<0 or x>room_width-16 or x<16 exit
if place_free(floor(x*(1/8))*8,floor(y*(1/8))*8) 
{
my_id=instance_create(floor(x*(1/8))*8+sprite_get_xoffset(sprite_index),floor(y*(1/8))*8+sprite_get_yoffset(sprite_index),entity)
my_id.sprite_index=sprite_index
with my_id
{
if sprite_width<=8 mask_index=mask8x8 else mask_index=mask16x16
if sprite_index=sprPlayer or sprite_index=sprEnemySoldier mask_index=maskSoldier
}
if sprite_index=sprBlock my_id.my_obj=block
if sprite_index=sprTankLeft my_id.my_obj=tankleft
if sprite_index=sprTankRight my_id.my_obj=tankright
if sprite_index=sprTankUp my_id.my_obj=tankup
if sprite_index=sprTankDown my_id.my_obj=tankdown
if sprite_index=sprCastle my_id.my_obj=castle
if sprite_index=sprBarracks my_id.my_obj=barracks
if sprite_index=sprFactory my_id.my_obj=factory
if sprite_index=sprCarFactory my_id.my_obj=carfactory
if sprite_index=sprEnemySoldier my_id.my_obj=enemysoldier
if sprite_index=sprPlayerCheer my_id.my_obj=player
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
my_x=display_mouse_get_x()*0.5*ratio
my_y=display_mouse_get_y()*0.5*ratio+base_y
draw_my_sprite()
draw_sprite(sprCursor,0,my_x,my_y)
draw_set_font(font0)
draw_set_halign(fa_left)
draw_set_color(c_gray)
draw_text(4,4,"PRESS F1 TO SAVE AND UPLOAD")
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
castles=0
players=0
with entity {if my_obj=player leveleditor.players+=1}
with entity {if my_obj=castle leveleditor.castles+=1}
if castles>0 and players>0
{
export_level()
fade_screen()
room=rmMenu
}
else
{
draw_set_font(font0)
draw_set_color(c_gray)
draw_set_halign(fa_center)
draw_text(640,10,"NO PLAYER OR CASTLE FOUND!")
screen_refresh()
sleep(1000)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
fade_screen()
room=rmMenu
// --- end code ---
