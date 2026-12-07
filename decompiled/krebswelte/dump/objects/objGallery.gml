// object objGallery (index 26)
// sprite: sprGallery
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=global.color
if global.players<0 exit
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_my_sprite()
start_x=x
i=0
repeat (global.players+1)
{
draw_sprite_filling(sprPlayerPortrait,0,start_x,y,c_white)
if i=global.current draw_sprite(sprSelect,0,start_x,y)
start_x+=32
i+=1
}
draw_set_color(c_white)
draw_set_font(font0)
start_y=y+72
draw_text(x-20,start_y,"POWER: "+string(global.my_gpower[global.current]))
start_y+=12
draw_text(x-20,start_y,"RATE: "+string(floor(60/global.my_rate[global.current]))+"/s")
start_y+=12
draw_text(x-20,start_y,"SPEED: "+string((global.my_shotspeed[global.current]/4)*0.6)+"km/s")
start_y+=12
draw_text(x-20,start_y,"ACCURACY: "+string((100-global.my_accuracy[global.current]))+"%")
start_y=y+72
draw_text(x+74,start_y,"CLIP: "+string(global.my_maxammo[global.current]))
start_y+=12
draw_text(x+74,start_y,"RELOAD: "+string(global.my_mreload[global.current]/60)+"s")
start_y+=12
draw_text(x+74,start_y,"TYPE: "+get_type(global.my_projectile[global.current]))
start_y+=12
draw_text(x+74,start_y,"5x: "+yes_no(global.my_shotgun[global.current]))
draw_set_font(font1)
draw_text(x+160,y+88,"BUDGET: $"+dollar(global.money))
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
sound_play(sndselect)
set_weapons()
if objDoor.image_index<7 objDoor.image_speed=0.5 else {with objDoor instance_create(x,y,objPlayer)}
instance_destroy()
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
sound_play(sndselect)
if global.current<global.players global.current+=1
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
sound_play(sndselect)
if global.current>0 global.current-=1
// --- end code ---
