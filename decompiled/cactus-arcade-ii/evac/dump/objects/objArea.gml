// object objArea (index 13)
// sprite: sprArea
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: collision with objPlayer (type=4, subtype=0) =====
// --- code action ---
with other {
my_id=instance_create(x,y-20,objMessage)
}
other.my_id.my_text=my_text
instance_destroy()
// --- end code ---
