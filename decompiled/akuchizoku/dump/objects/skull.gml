// object skull (index 74)
// sprite: headgrow
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=0
image_xscale=4
image_yscale=4
energie=25
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0 
{
instance_destroy()
dir=0
sound_play(weirdsplode)
player_create.shake=16
repeat (12)
{
my_id=instance_create(x,y,crazysmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
i=0
repeat (4)
{
my_id=instance_create(x,y,debris)
my_id.sprite_index=head_piece
my_id.direction=45+i*90
my_id.speed=2+random(4)
my_id.gravity_direction=210
my_id.gravity=0.12
my_id.image_blend=image_blend
my_id.color=make_color_hsv(h,225,255)
my_id.onsmoke=0
my_id.image_index=i*4
my_id.image_speed=0.1+random(0.1)
i+=1
}
}
if round(random(120))=1 and sprite_index=head_die image_speed=0.15+random(0.1)
if image_speed>0 and sprite_index=head_die {if round(random(1))=1 image_alpha=0.25+random(0.6)} else image_alpha=1
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=head_die
{
image_speed=0
image_index=0
}
else
{
sprite_index=head_die
image_speed=0
image_index=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(make_color_hsv(h,225,255),background_color,0.2)
draw_sprite_snap()
// --- end code ---
