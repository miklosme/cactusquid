// object object74 (index 74)
// sprite: sprite56
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_alpha=0
alarm[0]=40
alarm[1]=140
on=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
on=2
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1
{
if image_alpha<1 image_alpha+=0.025
}
if on=2
{
if image_alpha>0 image_alpha-=0.02 else {instance_destroy() instance_create(x,y,shmup_splash)}
}
// --- end code ---
