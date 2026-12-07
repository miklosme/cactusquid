left=place_free(x-1,y)
right=place_free(x+1,y)
up=place_free(x,y-1)
down=place_free(x,y+1)
if up=1 and right=1 and down=0 and left=0 image_index=1
if up=1 and right=0 and down=0 and left=1 image_index=2
if up=0 and right=0 and down=1 and left=1 image_index=3
if up=0 and right=1 and down=1 and left=0 image_index=4
if up=1 and right=1 and down=1 and left=0 image_index=4
if up=1 and right=0 and down=1 and left=1 image_index=3
if up=0 and right=1 and down=1 and left=1 image_index=4
if up=1 and right=1 and down=0 and left=1 image_index=1
//if round(random(10))=1 image_index+=5
