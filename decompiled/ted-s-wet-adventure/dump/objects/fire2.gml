// object fire2 (index 12)
// sprite: sprite7
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=random(0.5)
image_xscale=0.5+random(0.5)
image_yscale=0.5+random(0.5)
hit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(6))=1 image_angle+=-8+random(16)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if hit=0
{
tedfuzz.message="Ouch! It's hot!"
tedfuzz.message_time=120
tedfuzz.onfire=240
hit=1
}
// --- end code ---
