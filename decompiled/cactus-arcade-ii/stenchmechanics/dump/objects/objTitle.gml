// object objTitle (index 41)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bgm_Init()
global.song1=bgm_LoadMod("lamb_-_day_and_night.xm")
global.song2=bgm_LoadMod("lamb_-_mind_validator.xm")
bgm_Play(global.song1,1)

global.lights=0
global.findcorpse1=0
global.findcorpse2=0
global.foundblood=0
global.patologist=0
global.worker=0

global.exposed=0

global.x4y8lights=0
global.x3y7lights=0
global.x3y6lights=0
global.x3y4lights=0
global.x5y9lights=0
global.x5y7lights=0
global.x4y7lights=0

global.theend=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_font(font1)
draw_set_color(c_white)
draw_text_transformed(512,96,"STENCH MECHANICS",4,8,0)
draw_set_font(font0)
draw_set_color(c_ltgray)
draw_text_transformed(510,256,"GAME BY CACTUS  MUSIC BY LAMB",4,8,0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
bgm_FadeVol(global.song1,0,1500)
fade_out()
sleep(1000)
bgm_Stop(global.song1)
bgm_Play(global.song2,1)
room_goto_next()
// --- end code ---
