// object objBalloon (index 61)
// sprite: sprBalloon
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.4
image_xscale=1.5
image_yscale=1.5
current=0

bobdir=0

target_x=120+random(room_width-240)
target_y=120+random(room_height-240)

text[0]="I got to, got to, got to go"
text[1]="To some place far away"
text[2]="USA"
text[3]="There I'll stay til the end of days"
text[4]="I got to, got to, got to go"
text[5]="To some place far away"
text[6]="USA"
text[7]="There I'll stay til the end of days"
text[8]="I got to, got to, got to go"
text[9]="To some place far away"
text[10]="USA"
text[11]="There I'll stay til the end of days"
limit=11

start[0]=1000
stop[0]=2000
start[1]=2000
stop[1]=4000
start[2]=4000
stop[2]=6000
start[3]=6000
stop[3]=10000

start[4]=14000
stop[4]=15000
start[5]=15000
stop[5]=18000
start[6]=18000
stop[6]=20000
start[7]=20000
stop[7]=23000

start[8]=27000
stop[8]=28000
start[9]=28000
stop[9]=30000
start[10]=30000
stop[10]=33000
start[11]=33000
stop[11]=36000
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(120))=2 {
target_x=120+random(room_width-240)
target_y=120+random(room_height-240)
}

if point_distance(x,y,target_x,target_y)>64 {
motion_add(point_direction(x,y,target_x,target_y),0.1)
if speed>2 speed=2
} else {
target_x=120+random(room_width-240)
target_y=120+random(room_height-240)
}

image_angle=-hspeed*10
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//if room=level2 sprite_index=sprScreaming else sprite_index=sprSinging
if current<limit{
if current_time-objTimer.start>stop[current] current+=1

if current_time-objTimer.start>start[current] {
image_speed=0.5
sprite_index=sprBalloonSing
draw_set_font(fntGameplay)
draw_set_halign(fa_left)
draw_set_color(c_black)
draw_text_transformed(x+lengthdir_x(96,image_angle)-1,y+lengthdir_y(96,image_angle),text[current],1,2,image_angle)
draw_text_transformed(x+lengthdir_x(96,image_angle)+1,y+lengthdir_y(96,image_angle),text[current],1,2,image_angle)
draw_text_transformed(x+lengthdir_x(96,image_angle),y+lengthdir_y(96,image_angle)+1,text[current],1,2,image_angle)
draw_text_transformed(x+lengthdir_x(96,image_angle),y+lengthdir_y(96,image_angle)-1,text[current],1,2,image_angle)
draw_set_color(c_white)
draw_text_transformed(x+lengthdir_x(96,image_angle),y+lengthdir_y(96,image_angle),text[current],1,2,image_angle)
} else {image_speed=0 sprite_index=sprBalloonSing image_speed=0.25 image_index=0}
}
draw_sprite_ext(sprite_index,image_index,x,y+lengthdir_y(8,bobdir),image_xscale,image_yscale,image_angle,image_blend,image_alpha)

bobdir+=5
// --- end code ---
