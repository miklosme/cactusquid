// object bootdisk (index 4)
// sprite: sprite5
// mask: -1
// parent: important
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_xscale=1+random(0.01)
image_yscale=1+random(0.01)
if round(random(10))=1 image_angle+=1-random(2)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if image_index=0
{
other.message="Ted: It doesn't taste good!!!!"
other.message_time=140
sound_play(ted_chew)
image_index=1
other.progress+=1
}
// --- end code ---
