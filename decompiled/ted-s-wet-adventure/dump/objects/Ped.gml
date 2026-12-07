// object Ped (index 17)
// sprite: sprite15
// mask: -1
// parent: important
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hit=0
image_angle=random(10)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if hit=0
{
other.message="Ted: Oh no! It's Ped!"
other.message_time=120
sound_play(ted_speak)
hit=1
}
if hit=1 and other.message_time=0
{
other.message="Ted: Who could've done this?"
other.message_time=120
sound_play(ted_speak)
hit=2
}
if hit=2 and other.message_time=0
{
other.message="Tedfuzz: My nanas!"
other.message_time=120
sound_play(ted_speak)
other.progress+=1
hit=3
}
// --- end code ---
