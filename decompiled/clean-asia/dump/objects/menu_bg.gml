// object menu_bg (index 51)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(36))=1 instance_create(random(640),-64,flash_light)
if round(random(25))=1 on=0
if round(random(15))=1 on=1
if on=1
{
instance_create(random(640),random(480),sparks)
}
// --- end code ---
