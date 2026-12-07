// object level2 (index 142)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
current=0
reload=100
sh1=0
sh2=0
timeline_index=level2_tl
//song=SS_LoadSound("s1lv3.ogg")
//SS_LoopSound(song)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sh1=1 {sh1=0 sound_play(spaceshoot)}
if sh2=1 {sh2=0 sound_play(spaceshort)}
if instance_exists(boss) timeline_speed=0 else timeline_speed=1
exit
if !instance_exists(skeleton)
{
if current=0 
{
instance_create(760,200,lvl2_enemy3)
}
if current=1 
{
instance_create(760,200,lvl2_barracuda)
}
if current=2 
{
instance_create(760,200,lvl2_squid)
}
current+=1
}
// --- end code ---
