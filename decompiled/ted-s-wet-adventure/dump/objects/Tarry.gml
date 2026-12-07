// object Tarry (index 5)
// sprite: sprite6
// mask: -1
// parent: important
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
message=0
image_speed=0
alarm[0]=1
hit=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_index=floor(random(4))
alarm[0]=1+random(30)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if other.progress=0
{
if other.message_time=0 and message=0
{
other.message="Tarry: I can find your#banana with my#SENDLA OS computer!!!!"
other.message_time=180
message=1
sound_play(tarry_speak)
}
if other.message_time=0 and message=1
{
other.message="Tarry: But I've lost#the boot disk!!"
other.message_time=140
message=2
sound_play(tarry_speak)
}
if other.message_time=0 and message=2
{
other.message="Tarry: Can you please find#it for me, Ted?!?!!"
other.message_time=140
message=3
other.progress+=1
sound_play(tarry_speak)
}
}
if other.progress=2
{
if other.message_time=0 and message=0
{
other.message="Tarry: Did you find#my bootdisk Ted?"
other.message_time=180
message=1
sound_play(tarry_speak)
}
if other.message_time=0 and message=1
{
other.message="Tedfuzz: I ate the metal#nana!!!"
other.message_time=120
message=2
sound_play(ted_speak)
}
if other.message_time=0 and message=2
{
other.message="Tarry: You ate my bootdisk?!?!"
other.message_time=120
message=3
sound_play(tarry_speak)
}
if other.message_time=0 and message=3
{
other.message="Tedfuzz: I want my nanas!!!"
other.message_time=120
message=4
sound_play(ted_speak)
}
if other.message_time=0 and message=4
{
other.message="Tarry: AARGGGHHH!!"
other.message_time=120
message=5
sound_play(tarry_speak)
sound_play(explode)
other.progress+=1
instance_destroy()
repeat 20
instance_create(x-40+random(80),y-40+random(80),fire)
repeat 10
instance_create(x-60+random(120),y-60+random(120),blood)
}
}
// --- end code ---
