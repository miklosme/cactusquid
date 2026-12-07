// object objWerewolf3D (index 81)
// sprite: -1
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
fix_surfaces()
draw_set_blend_mode(bm_normal)
background_showcolor=1
global.parts=0
d3d_start()
d3d_set_fog(1,c_black,600,700)
d3d_set_lighting(0)
stepheight=0
my_speed=0
dir=0
index=0
grassx=0
grassy=0
surf=surface_create(room_width/4,room_height/4)
set_automatic_draw(false)
bgdir=0
bgrot1=0
bgrot2=0
instruction=100

i=0
repeat (6) {
taken[i]=0
myx[i]=0
myy[i]=0
i+=1
}

repeat (32) {
instance_create(64+random(room_width),random(room_height),objHouse3D)
}


repeat (32) {
my_id=instance_create(random(room_width),random(room_height),objRunner3D)
with my_id {
while !place_free(x,y) {x=random(room_width) y=random(room_width)}
}
}




i=0
repeat (6) {
my_id=instance_create(room_width/2-room_width/4+random(room_width/2),room_height/2-room_height/4+random(room_width/2),objSkeleton3D)
with my_id {
if instance_number(objSkeleton3D)>1 {
global.dist=get_nearest(objSkeleton3D)
global.myid=-123123
with objSkeleton3D {if point_distance(x,y,global.myx,global.myy)=global.dist global.myid=id}
target=global.myid
while point_distance(x,y,target.x,target.y)<80 {
x+=-8+random(16)
y+=-8+random(16)
global.dist=get_nearest(objSkeleton3D)
global.myid=-123123
with objSkeleton3D {if point_distance(x,y,global.myx,global.myy)=global.dist global.myid=id}
target=global.myid
}
}
instance_create(x,y,objBody)
}
my_id.image_index=i
i+=1
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objSkeleton3D) {
if my_speed>0 my_speed-=0.0125
} else {if my_speed<6 my_speed+=0.05}
target=instance_nearest(x,y,objSkeleton3D)
if instance_exists(target) {
direction=turn(direction,point_direction(x,y,target.x,target.y),0.5+my_speed*1.6)
}

x+=lengthdir_x(my_speed,direction)
y+=lengthdir_y(my_speed,direction)
grassx-=lengthdir_x(my_speed,direction)
grassy-=lengthdir_y(my_speed,direction)
if grassx>100 grassx=-100
if grassx<-100 grassx=100
if grassy>100 grassy=-100
if grassy<-100 grassy=100

surface_set_target(surf)
d3d_set_projection(x,y,8+stepheight,x+lengthdir_x(10,direction),y+lengthdir_y(10,direction),8+stepheight,0,0,1)
screen_redraw()
surface_reset_target()
d3d_set_projection_ortho(0,0,room_width,room_height,0)
draw_clear(c_black)
draw_surface_ext(surf,0,0,4,4,0,c_white,1)
i=0
repeat (6) {
myx[i]+=0.5-random(1)
myy[i]+=0.5-random(1)
if round(random(30))=2 myx[i]=0
if round(random(30))=2 myy[i]=0
if taken[i]=1 blend=c_white else blend=c_black
draw_sprite_ext(sprSkeletonPieces,i,room_width/2-350+i*100+myx[i],316+myy[i],3,3,0,blend,1)
i+=1
}
draw_set_blend_mode(bm_subtract)
draw_circle_color(room_width/2,room_height/2,room_width*0.7,c_black,c_gray,0)
draw_set_blend_mode(bm_normal)
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
if instruction>0 {
instruction-=1
draw_set_color(c_black)
 draw_text_transformed(room_width/2-2,room_height/3,"RUN (Z) AND COLLECT#THE SKELETON!",2.5,2.5,0)
 draw_text_transformed(room_width/2+2,room_height/3,"RUN (Z) AND COLLECT#THE SKELETON!",2.5,2.5,0)
draw_text_transformed(room_width/2,room_height/3-2,"RUN (Z) AND COLLECT#THE SKELETON!",2.5,2.5,0)
draw_text_transformed(room_width/2,room_height/3+2,"RUN (Z) AND COLLECT#THE SKELETON!",2.5,2.5,0)
draw_set_color(merge_color(c_lime,c_yellow,random(1)))
draw_text_transformed(room_width/2,room_height/3,"RUN (Z) AND COLLECT#THE SKELETON!",2.5,2.5,0)

}
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,24,string(round((93980-(current_time-objTimer.start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,24,string(round((93980-(current_time-objTimer.start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24+1,string(round((93980-(current_time-objTimer.start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24-1,string(round((93980-(current_time-objTimer.start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,24,string(round((93980-(current_time-objTimer.start))*(1/1000))),2,2,0)
screen_refresh()
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
set_automatic_draw(true)
d3d_end()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
background_color=merge_color(c_black,c_red,0.25+lengthdir_x(0.25,bgdir))
bgrot1+=0.01
bgrot1-=0.01
bgdir+=10
stepheight=lengthdir_x(1,dir)
dir+=(my_speed+speed)*2
d3d_set_projection(x,y,8+stepheight,x+lengthdir_x(10,direction),y+lengthdir_y(10,direction),8+stepheight,0,0,1)
draw_set_color(c_white)
tex=sprite_get_texture(sprGrass,index)
if index<4.5 index+=0.125 else index=0
d3d_draw_floor(x-700+grassx,y-700+grassy,0,x+700+grassx,y+700+grassy,0,tex,30,30)

d3d_transform_set_identity()
d3d_transform_add_rotation_z(bgrot1)
d3d_transform_add_translation(x,y,0)
d3d_draw_cylinder(-700,-700,300,700,700,0,sprite_get_texture(sprCloudsBG,0),4,1,0,16)
d3d_transform_set_identity()
d3d_transform_set_identity()
d3d_transform_add_rotation_z(bgrot2)
d3d_transform_add_translation(x,y,0)
d3d_draw_cylinder(-700,-700,300,700,700,0,sprite_get_texture(sprCloudsBG,0),6,1,0,16)
d3d_transform_set_identity()

tex=sprite_get_texture(sprClaws,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(lengthdir_x(20,dir*0.5))
d3d_transform_add_rotation_z(direction-5)
d3d_transform_add_translation(x+lengthdir_x(1,direction+90),y+lengthdir_y(1,direction+90),8+stepheight)
d3d_draw_wall(0,0,1,6,0,-1,tex,1,1)
d3d_transform_set_identity()

tex=sprite_get_texture(sprClaws,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-lengthdir_x(20,dir*0.5))
d3d_transform_add_rotation_z(direction+5)
d3d_transform_add_translation(x+lengthdir_x(1,direction-90),y+lengthdir_y(1,direction-90),8+stepheight)
d3d_draw_wall(0,0,1,6,0,-1,tex,1,1)
d3d_transform_set_identity()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
my_speed+=0.2
if my_speed>5 my_speed=5
// --- end code ---
