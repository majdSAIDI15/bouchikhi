import sys, os, time
from rembg import remove, new_session
from PIL import Image
s = new_session(os.environ.get("REMBG_MODEL", "birefnet-portrait"))
for src, dst in zip(sys.argv[1::2], sys.argv[2::2]):
    t = time.time()
    im = Image.open(src).convert("RGB")
    out = remove(im, session=s)
    out.save(dst); print(os.path.basename(dst), out.size, round(time.time()-t, 1), "s", flush=True)
