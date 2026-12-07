// object objFrame (index 13)
// sprite: sprBlock
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.level=0
on=1
bgm_Init()
song=bgm_LoadMod("blues.xm")
bgm_Play(song,1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0
{
with all {if image_yscale>0 image_yscale-=0.025}
if image_yscale<=0 {screen_redraw() sleep(1000) bgm_Close() sleep(500) game_end()}
}
else image_yscale=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_line(0,0,640,0)
draw_line(0,320,640,320)
draw_line(0,-1,640,-1)
draw_line(0,319,640,319)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
on=0
with objPlayer
{
dir=0
repeat (8)
{
my_id=instance_create(x,y+8,objParticle)
my_id.direction=dir
my_id.speed=1
dir+=45
}
instance_destroy()
}

bgm_FadeVol(song,0,1000)
// --- end code ---
