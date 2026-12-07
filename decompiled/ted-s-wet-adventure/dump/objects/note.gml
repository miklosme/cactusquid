// object note (index 15)
// sprite: sprite12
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
other.message="Note: I know who's#got your nanas!"
other.message_time=140
sound_play(ted_read)
hit=1
}
if hit=1 and other.message_time=0
{
other.message="Note: Meet me by the lake!"
other.message_time=140
sound_play(ted_read)
hit=2
}
if hit=2 and other.message_time=0
{
other.message="Ted: My nanas!"
other.message_time=120
sound_play(ted_speak)
other.progress+=1
hit=3
instance_destroy()
}
// --- end code ---
