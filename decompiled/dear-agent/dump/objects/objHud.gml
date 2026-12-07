// object objHud (index 12)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
current=0
letter=0
messages=6
index=0
call=0
talking=0
gameover=0
wait=180
alarm[0]=120
background_blend[0]=background_color
if room=rmBetween {
if global.nextroom=rmIntro1 {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="THANK YOU FOR YOUR CONTRIBUTION!"
message[3]="WE HAVE NO FURTHER USE FOR YOU!"
message[4]="THAT IS ALL YOU NEED TO KNOW!"
message[5]="FORGET YOUR DUTIES!"
message[6]="HUGS AND KISSES..."
} else {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="WE NEED YOU FOR ANOTHER MISSION!"
message[3]="PLEASE PROCEED TO THE TELEPORTER!"
message[4]="THAT IS ALL YOU NEED TO KNOW!"
message[5]="REMEMBER YOUR DUTIES!"
message[6]="HUGS AND KISSES..."
}
}


if room=rmLevel1 {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="THIS IS THE TERRORIST TRAINING CAMP!"
message[3]="DESTROY THEIR EQUIPMENT!"
message[4]="ELIMINATE ALL THREAT!"
message[5]="THIS IS YOUR DUTY!"
message[6]="HUGS AND KISSES..."
}


if room=rmLevel2 {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="THIS IS THE TERRORIST DRUG FACTORY!"
message[3]="DESTROY ALL DRUGS!"
message[4]="ELIMINATE ALL THREAT!"
message[5]="THIS IS YOUR DUTY!"
message[6]="HUGS AND KISSES..."
}

if room=rmLevel3 {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="THIS IS THE TERRORIST MONEY BANK!"
message[3]="DESTROY THEIR FUNDS!"
message[4]="ELIMINATE ALL THREAT!"
message[5]="THIS IS YOUR DUTY!"
message[6]="HUGS AND KISSES..."
}

if room=rmLevel4 {
message[0]="DEAR AGENT!"
message[1]="THIS IS YOUR FATHER!"
message[2]="THIS IS THE TERRORIST HEAD QUARTERS!"
message[3]="DESTROY THE TERRORISTS!"
message[4]="ELIMINATE ALL THREAT!"
message[5]="THIS IS YOUR DUTY!"
message[6]="HUGS AND KISSES..."
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
call=1
sound_play(sndCall)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gameover=1 {
if wait>0 wait-=1 else room=rmIntro1
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
global.win=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_color(c_black)
draw_text(16,8,string(floor(global.battery)))
draw_text(48,8,string(floor(global.bombs)))
draw_sprite(sprIcons,0,8,8)
draw_sprite(sprIcons,1,40,8)

if global.win=1 {
draw_sprite(sprWinLose,0,8,20)
index+=0.5
if frac(round(index*0.125)*0.5)>0 draw_text(24,26,"PRESS C TO ADVANCE")
exit
} else { 
if !instance_exists(objPlayer) and !instance_exists(objAppear) {
draw_sprite(sprWinLose,1,8,20)
index+=0.5
if frac(round(index*0.125)*0.5)>0 draw_text(24,26,"PRESS C TO RESTART")
exit
} else {
if global.battery<=0 and global.bombs<=0 {
if room=rmBetween nothing=1 else {
draw_sprite(sprWinLose,0,8,20)
index+=0.5
if frac(round(index*0.125)*0.5)>0 draw_text(24,26,"PRESS R TO RESTART")
exit
}
}
}
}

if call=1 {
draw_sprite(sprPhone,index,8,20)
index+=0.5
if frac(round(index*0.125)*0.5)>0 draw_text(24,26,"PRESS C TO ANSWER PHONE")
}
if talking=1 {
if letter<string_length(message[current]) {
letter+=0.5
index+=0.5
} else index=2
draw_sprite(sprTalking,index,8,20)
draw_text(24,26,string_copy(message[current],1,floor(letter)))
}
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
room_restart()
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if objDoor.sprite_index=sprTeleporterOn {
if !instance_exists(objPlayer) {
if global.win=1 {
if room=rmBetween room=global.nextroom else room=rmBetween
}
}
} else {
if !instance_exists(objPlayer) and !instance_exists(objAppear) room_restart()
}
if call=1 {
talking=1
call=0
exit
}
if talking=1 {
if letter<string_length(message[current]) {letter=string_length(message[current]) exit}
if current<messages current+=1 else {talking=0 if global.nextroom=rmIntro1 and room=rmBetween gameover=1 else {with objCage on=0 sound_play(sndUnlock)}}
letter=0
}
// --- end code ---
