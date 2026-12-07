// object Froogle (index 22)
// sprite: sprite24
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_angle=random(10)
hit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x>320 x-=2 else image_speed=0
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if x=320 and hit=0
{
other.message="Froogle: I'm glad to see#you're still alive!"
other.message_time=140
hit+=1
sound_play(tarry_speak)
}
if hit=1 and other.message_time=0
{
other.message="Froogle: Do you want#your bananas?"
other.message_time=140
hit+=1
sound_play(tarry_speak)
}
if hit=2 and other.message_time=0
{
other.message="Tedfuzz: I want my nanas!"
sound_play(ted_speak)
other.message_time=140
hit+=1
}
if hit=3 and other.message_time=0
{
other.message="Froogle: I know who#took your nanas!"
other.message_time=140
hit+=1
sound_play(tarry_speak)
}
if hit=4 and other.message_time=0
{
other.message="Tedfuzz: I want my nanas!"
sound_play(ted_speak)
other.message_time=140
hit+=1
}
if hit=5 and other.message_time=0
{
other.message="Froogle: It was..."
sound_play(tarry_speak)
other.message_time=140
hit+=1
}
if hit=6 and other.message_time=0
{
other.message="Froogle: AAARGH!"
sound_play(tarry_speak)
other.message_time=140
sound_play(explode)
repeat 10 instance_create(x-60+random(120),y-60+random(120),blood)
instance_destroy()
other.progress+=1
}
// --- end code ---
