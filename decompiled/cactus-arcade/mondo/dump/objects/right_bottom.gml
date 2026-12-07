// object right_bottom (index 51)
// sprite: sprite17
// mask: -1
// parent: movings
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
top=instance_create(x-16,y-16,horwall)
bottom=instance_create(x-16,y+16,horwall)
right=instance_create(x-16,y-16,vertwall)
left=instance_create(x+16,y-16,vertwall)
tamount=1
bamount=1
lamount=1
ramount=1
ltarget=1
rtarget=1
btarget=1
ttarget=1
add_x=+16
add_y=+16
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
top.x=x-48+(32*tamount)
bottom.x=x-48+(32*bamount)
left.y=y-48+(32*lamount)
right.y=y-48+(32*ramount)
top.y=y-16
bottom.y=y+16
left.x=x-16
right.x=x+16
if reload>0
{
reload-=1
if tamount>ttarget tamount-=0.1
if lamount>ltarget lamount-=0.1
if ramount>rtarget ramount-=0.1
if bamount>btarget bamount-=0.1
if tamount<ttarget tamount+=0.1
if lamount<ltarget lamount+=0.1
if ramount<rtarget ramount+=0.1
if bamount<btarget bamount+=0.1
}
else
{
bamount=round(bamount)
lamount=round(lamount)
ramount=round(ramount)
tamount=round(tamount)
}
// --- end code ---
