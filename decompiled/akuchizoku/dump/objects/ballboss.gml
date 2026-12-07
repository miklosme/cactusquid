// object ballboss (index 67)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
repeat (16)
{
my_id[i]=instance_create(x,y,bosspiece)
my_id[i].image_index=(36/16)*i
i+=1
}
// --- end code ---
