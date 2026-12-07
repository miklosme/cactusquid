// object player (index 0)
// sprite: smallcircle
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !variable_global_exists("gun") global.gun=1
d3d_start()
z=0
zdir=0
display_mouse_set(display_get_width()*0.5,display_get_height()*0.5)
d3d_set_fog(1,c_black,0,0)
d3d_set_lighting(0)
zground=0
zspeed=0
dist=0
stepreload=0
draw_x=0
draw_y=0
draw_z=0
gundir=90
reload=0
reload2=0
if room=credits_level message[0]="USER ID: CIVILIAN-65386" else message[0]="USER ID: AGENT-65386"
message[2]="TEMPERATURE: -10°C"
message[1]="REGION: "
random_set_seed(room)
i=0
repeat (3)
{
message[1]+=chr(round(65+random(25)))
repeat (3) message[1]+=string(floor(random(10))) 
i+=1
if i<=2 message[1]+="-"
}
if room=credits_level message[3]="ACTIVITY: FAILURE" else message[3]="ACTIVITY: MISSION IN PROGRESS"
message[4]="STATUS: ALL FUNCTIONS NORMAL"
message[5]="ADJUST VISOR SENSITIVITY WITH + AND -"
letter=0
my_message=0
alarm[0]=150
global.number=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
letter=0
if my_message<5 my_message+=1 else my_message=0
alarm[0]=150
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
zdir+=(display_mouse_get_y()-display_get_height()*0.5)*global.ysense
if zdir<-85 zdir=-85
if zdir>85 zdir=85
direction-=(display_mouse_get_x()-display_get_width()*0.5)*global.xsense
display_mouse_set(display_get_width()*0.5,display_get_height()*0.5)
zground=-100000
if !mouse_check_button(mb_right) {if gundir>-45 gundir-=5}
if reload>0 reload-=1
if reload2>0 reload2-=1
with instance_nearest(x,y,legball)
{
if sndreload>0 sndreload-=1 else {sndreload=1 if point_distance(x,y,player.x,player.y)<1000 {sound_volume(flearun,1-point_distance(x,y,player.x,player.y)*0.001) sound_play(flearun)}}
}
if !place_meeting(x,y,box) {if z=zground {global.number=0}}
// --- end code ---

// ===== EVENT: collision with angry_native (type=4, subtype=37) =====
// --- code action ---
if z<13 and z>-13 {if atmosphere.dead=0 {sound_play(nativekill) atmosphere.dead=1}}
// --- end code ---

// ===== EVENT: collision with elevator (type=4, subtype=32) =====
// --- code action ---
if zspeed<0.6 and z<other.z+400 and z>other.z-0.2 zspeed+=0.2
// --- end code ---

// ===== EVENT: collision with legball (type=4, subtype=20) =====
// --- code action ---
if z<other.z+6 room_restart()
// --- end code ---

// ===== EVENT: collision with native (type=4, subtype=11) =====
// --- code action ---
if z<13 and z>-13 {if atmosphere.dead=0 {sound_play(nativekill) atmosphere.dead=1}}
// --- end code ---

// ===== EVENT: collision with door (type=4, subtype=4) =====
// --- code action ---
if other.on=0 exit
if z>other.z+4 or z<other.z-4 exit
if dist>0 dist-=15 else {if room=room_last end_game() else room_goto_next()}
// --- end code ---

// ===== EVENT: collision with heightchanger (type=4, subtype=3) =====
// --- code action ---
if z+zspeed>=other.z2-1 {if z=zground exit zground=other.z2} else {if z+10+zspeed>other.z2 zspeed=0}
// --- end code ---

// ===== EVENT: keyboard subtract (type=5, subtype=109) =====
// --- code action ---
global.xsense=global.xsense*0.99
global.ysense=global.ysense*0.99
// --- end code ---

// ===== EVENT: keyboard add (type=5, subtype=107) =====
// --- code action ---
global.xsense=global.xsense*1.01
global.ysense=global.ysense*1.01
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
add_x=lengthdir_x(2,direction)
add_y=lengthdir_y(2,direction)
if place_free(x+add_x,y) x+=add_x
if place_free(x,y+add_y) y+=add_y
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
add_x=lengthdir_x(2,direction+180)
add_y=lengthdir_y(2,direction+180)
if place_free(x+add_x,y) x+=add_x
if place_free(x,y+add_y) y+=add_y
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
add_x=lengthdir_x(2,direction-90)
add_y=lengthdir_y(2,direction-90)
if place_free(x+add_x,y) x+=add_x
if place_free(x,y+add_y) y+=add_y
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
add_x=lengthdir_x(2,direction+90)
add_y=lengthdir_y(2,direction+90)
if place_free(x+add_x,y) x+=add_x
if place_free(x,y+add_y) y+=add_y
// --- end code ---

// ===== EVENT: mouse global_right_button (type=6, subtype=51) =====
// --- code action ---
if global.gun=1
{
if gundir<0 gundir+=5
}
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if global.gun=0 exit
if reload>0 or reload2>0 exit

if gundir>-45
{
sound_play(gunshoot)
my_id=instance_create(x+lengthdir_x(lengthdir_x(6,(zdir+gundir)+reload*0.4),direction)+lengthdir_x(0.5,direction-90),y+lengthdir_y(lengthdir_x(6,(zdir+gundir)+reload*0.4),direction)+lengthdir_y(0.5,direction-90),bullet)
my_id.speed=point_distance(0,0,lengthdir_x(lengthdir_x(8,(zdir+gundir)+reload*0.4),direction),lengthdir_y(lengthdir_x(8,(zdir+gundir)+reload*0.4),direction))
my_id.direction=direction
my_id.zdir=(zdir+gundir)+reload*0.4
my_id.zspeed=lengthdir_y(8,(zdir+gundir)+reload*0.4)
my_id.z=z+8+lengthdir_y(6,(zdir+gundir)+reload*0.4)-lengthdir_x(0.3,(zdir+gundir)+reload*0.4)
reload=6
reload2=20
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//draw_set_color(c_black)
//draw_rectangle(0,0,room_width,room_height,0)
draw_x+=0.0075-random(0.015)
draw_y+=0.0075-random(0.015)
draw_z+=0.0075-random(0.015)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
if round(random(20))=1 draw_z=0
if z>zground zspeed-=0.1
if z+zspeed<=zground {if abs(zspeed)>1 sound_play(landsnd) zspeed=0 z=zground}
z+=zspeed
if z<-500 room_restart()
d3d_set_projection(x+draw_x,y+draw_y,z+draw_z+8,x+lengthdir_x(lengthdir_x(4,zdir),direction),y+lengthdir_y(lengthdir_x(4,zdir),direction),z+8+lengthdir_y(4,zdir),0,0,1)
draw_set_color(c_white)
if global.start=0 exit
d3d_set_fog(1,background_color,0,dist)
if room=startroom {if z>4 z=4 {if zspeed>0 zspeed=0} draw_set_color(c_dkgray) d3d_draw_floor(0,0,16,400,360,16,-1,1,1) draw_set_color(c_white)}
if dist<400 dist+=5
if stepreload>0 
{
stepreload-=1
}
else
{
stepreload=8
if z=zground
{
if keyboard_check(ord('A')) or keyboard_check(ord('D')) or keyboard_check(ord('S')) or keyboard_check(ord('W'))
{
sound_play(step)
}
}
}
//d3d_draw_floor(0,0,0,room_width,room_height,0,-1,1,1)
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if z=zground {sound_play(jumpsnd) zspeed=2.8}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
end_game()
// --- end code ---
