// object objGameOver (index 58)
// sprite: sprGameover
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir=0
h=0
on=0
alarm[1]=360
shake=0

alarm[0]=20
image_alpha=0

with all {
if object_index=objGameOver nothing=1 else instance_destroy()
}

sound_stop(sndMusic)
sound_play(sndGameOver)

wait=60

global.surf=surface_create(room_width,room_height)
surface_set_target(global.surf)
draw_sprite(global.sprite,0,0,0)
surface_reset_target()
my_x=0

deathcause[0]="YOU DIED!"
deathcause[1]="NOT ENOUGH ENERGY CUBES!"
deathcause[2]="NOT ENOUGH VICTIMS!"
deathcause[3]="DIDN'T PUSH THE KEYS FAST ENOUGH!"
deathcause[4]="NOT ENOUGH SKELETON PARTS!"
deathcause[5]="DIDN'T ASSEMBLE FAST ENOUGH!"
deathcause[6]="DIDN'T KILL THE BOSS IN TIME!"
deathtext=deathcause[global.deathcause]
jumble=0
jumbletext=""
repeat (20) jumbletext+=chr(floor(random(255)))
alarm[2]=100+random(20)
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
jumble=100+random(10)
alarm[0]=jumble+100+random(50)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
with all instance_destroy()
sound_stop(sndGameOver)
room=level1intro
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

surface_set_target(global.surf)
repeat (4) {
myx=random(room_width)
myy=random(room_height)
width=random(100)
height=random(100)
draw_sprite_part_ext(global.sprite,0,myx,myy,width,height,-width*0.5+random(room_width),-height*0.5+random(room_width),1,1,make_color_hsv(random(255),50,255),0.5+round(random(1))*0.5)
}
surface_reset_target()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if jumble>0 {
jumble-=1
repeat (4) deathtext=string_replace(deathtext,chr(65+floor(random(65))),chr(65+floor(random(65))))
deathtext+="#"+jumbletext
} else {
deathtext=deathcause[global.deathcause]+"#"+jumbletext
}
jumbletext=string_replace(jumbletext,chr(floor(random(255))),chr(floor(random(255))))
if wait>0 {draw_set_blend_mode(bm_add) draw_surface(global.surf,my_x,0) draw_set_blend_mode(bm_normal) draw_surface_ext(global.surf,my_x,0,1,1,0,make_color_hsv(random(255),100,255),random(0.5)) my_x+=1 wait-=1 exit}

/*my_y=48
last_y=48
draw_set_color(make_color_hsv(h,255,200+lengthdir_x(55,dir)))
draw_rectangle(0,0,room_width,room_height,0)
draw_set_color(c_white)
draw_rectangle(96,44,room_width-96,room_height-44,0)
while my_y<room_height-48 {
my_y+=random(48)
if my_y>room_height-48 my_y=room_height-48
draw_set_color(make_color_hsv(random(255),100,255))
if round(random(12))=2 draw_set_color(c_white)
if round(random(12))=2 draw_set_color(c_black)
draw_rectangle(100,last_y,room_width-100,my_y,0)
last_y=my_y
}
h+=13.37 if h>255 h-=255
dir+=4

if round(random(10))=2 {shake=10 image_xscale=0.95+random(0.1)}
if round(random(10))=2 {shake=10 image_yscale=0.95+random(0.1)}
if round(random(10))=2 {shake=10 image_angle=-2.5+random(5)}

 image_blend=make_color_hsv(random(255),255,255)
if shake>0 shake-=1
draw_sprite_ext(sprite_index,image_index,x-shake+random(shake*2),y-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)*/



if on=1 {
my_y=0
last_y=0
while my_y<room_height {
my_y+=random(48)
draw_set_color(make_color_hsv(random(255),100,255))
if round(random(12))=2 draw_set_color(c_white)
if round(random(12))=2 draw_set_color(c_black)
draw_rectangle(0,last_y,room_width,my_y,0)
last_y=my_y
}

if round(random(10))=2 {shake=10 image_xscale=0.95+random(0.1)}
if round(random(10))=2 {shake=10 image_yscale=0.95+random(0.1)}
if round(random(10))=2 {shake=10 image_angle=-2.5+random(5)}

 image_blend=make_color_hsv(random(255),255,255)
if shake>0 shake-=1
}

draw_set_color(merge_color(c_red,c_maroon,0.5+lengthdir_x(0.5,dir)))
dir+=5



if image_alpha<1 image_alpha+=0.1
draw_sprite_ext(sprite_index,image_index,x-shake+random(shake*2),y-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_halign(fa_center)
draw_set_font(fntSinging)
draw_set_color(c_black)
draw_text(room_width/2-2,room_height*0.75,deathtext)
draw_text(room_width/2+2,room_height*0.75,deathtext)
draw_text(room_width/2,room_height*0.75-2,deathtext)
draw_text(room_width/2,room_height*0.75+2,deathtext)
draw_set_color(merge_color(c_red,c_orange,random(1)))
draw_text(room_width/2,room_height*0.75,deathtext)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
exit
with all instance_destroy()
sound_stop(sndGameOver)
surface_free(global.surf)
room=level1intro
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
sprite_delete(global.sprite)
with all instance_destroy()
sound_stop(sndGameOver)
surface_free(global.surf)
room=level1intro
// --- end code ---
