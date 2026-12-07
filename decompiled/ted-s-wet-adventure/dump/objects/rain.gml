// object rain (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
number=1+round(random(65))
i=0
repeat 66
{
rain_x[i]=random(room_width)
rain_y[i]=random(room_height)
rain_angle[i]=random(360)
rain_index[i]=floor(random(4))
i+=1
}
alarm[0]=1+random(30)
sleeping=0
my_dir=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
number=round(random(65))
i=0
repeat number
{
rain_x[i]=random(room_width)
rain_y[i]=random(room_height)
rain_angle[i]=random(360)
i+=1
}
alarm[0]=1+random(30)
if !instance_exists(tedfuzz) exit
if round(random(100))=1 and tedfuzz.message_time=0 and !instance_exists(hostile) and !instance_exists(Giant_Jed)
{
tedfuzz.message="ZZZZZZZ!!!"
tedfuzz.message_time=100
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
i=0
repeat number-1
{
draw_sprite_ext(sprite2,rain_index[i],rain_x[i],rain_y[i],1,1,rain_angle[i],c_white,1)
i+=1
}
if !instance_exists(tedfuzz) and !room=room1
{
draw_sprite_ext(sprite25,0,320,240,1.75+lengthdir_x(0.5,my_dir),1.75+lengthdir_x(0.5,my_dir),0,c_white,1)
my_dir+=3
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=room1 game_end() else game_restart()
// --- end code ---
