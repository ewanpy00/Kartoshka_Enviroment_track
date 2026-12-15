"""Reproducible local motion-graphics render. No credentials or network required.

python3 video-demo/render.py --preview   # six PNGs + contact sheet
python3 video-demo/render.py            # narrated MP4, captions and poster
"""
import argparse
from functools import lru_cache
import json
import math
import re
from pathlib import Path
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
OUT = ROOT / "output"
W, H, FPS = 1920, 1080, 30
BG = "#F3F2E9"
INK = "#193E33"
MUTED = "#667467"
LINE = "#D7DDCF"
LIME = "#DCEC9E"
PAPER = "#FCFCF5"
ORANGE = "#BD734E"
PHOTO_BOX = (660, 202, 1140, 642)
BOARD = json.loads((ROOT / "storyboard.json").read_text())
CAPTION_PHRASES = {
    "intro": ["Meet Liwa Farms: a tabletop prototype", "exploring a smarter route for farm water."],
    "controller": ["An Arduino Uno coordinates the sequence.", "A two-channel relay switches the pumps."],
    "pumps": ["Small pumps and clear tubing connect the containers,", "modelling the water-routing stages."],
    "lcd": ["On the display, follow each channel switching on,", "with both pumps pausing between cycles."],
    "concept": ["The wider concept links palms, Salicornia,", "brine shrimp and salt recovery,", "with salinity sensing guiding water routing."],
    "outro": ["From a tabletop controller,", "toward a closed-loop farm."],
}

def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)

def duration(path):
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ], text=True))

def prepare():
    OUT.mkdir(exist_ok=True)
    cursor = 0
    captions = []
    for s in BOARD["scenes"]:
        raw = ASSETS / f'{s["id"]}-voice.wav'
        trimmed = ASSETS / f'{s["id"]}-trim.wav'
        if not trimmed.exists():
            trim = "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-50dB"
            run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                 trim + ",areverse," + trim + ",areverse", "-ar", "48000", "-ac", "1", str(trimmed)])
        s["voice_duration"] = duration(trimmed)
        s["duration"] = math.ceil(max(s["minimum_duration"], s["voice_duration"] + .95) * FPS) / FPS
        s["start"] = cursor
        s["frames"] = round(s["duration"] * FPS)
        s["voice_path"] = str(trimmed)
        phrases = CAPTION_PHRASES[s["id"]]
        total = sum(len(p.split()) for p in phrases)
        c = cursor + .4
        for phrase in phrases:
            end = c + s["voice_duration"] * len(phrase.split()) / total
            captions.append({"start": c, "end": end, "text": phrase})
            c = end
        cursor += s["duration"]
    BOARD["duration"] = cursor
    # Align the display copy to the generated speech, retaining approved spelling.
    verified = ASSETS / "verified-transcript.json"
    if verified.exists():
        words = json.loads(verified.read_text()).get("words", [])
        def tokens(text):
            replacements = {"lewa": "liwa", "modeling": "modelling"}
            return [replacements.get(w, w) for w in re.findall(r"[a-z]+", text.lower())]
        spoken = [token for w in words for token in tokens(w["word"])]
        expected = [token for c in captions for token in tokens(c["text"])]
        if spoken != expected or len(words) != len(spoken):
            raise RuntimeError("Narration differs from script; review the transcript before rendering.")
        offset = 0
        for c in captions:
            count = len(tokens(c["text"]))
            c["start"] = max(.3, float(words[offset]["start"]) - .04)
            c["end"] = float(words[offset + count - 1]["end"]) + .13
            offset += count
        for i, c in enumerate(captions[:-1]):
            c["end"] = min(c["end"], captions[i+1]["start"] - .03)
        BOARD["caption_timing"] = "Aligned to transcribed narration word timestamps"
    BOARD["captions"] = captions
    (ROOT / "timeline.json").write_text(json.dumps(BOARD, indent=2) + "\n")
    return captions

@lru_cache(maxsize=80)
def font(size, weight=400, family="Outfit"):
    f = ImageFont.truetype(str(ASSETS / "fonts" / (family + ".ttf")), size)
    axes = f.get_variation_axes()
    f.set_variation_by_axes([weight if a["name"] == b"Weight" else a["default"] for a in axes])
    return f

def ease(t):
    t = max(0, min(1, t))
    return 1 - (1 - t) ** 3

def txt(draw, xy, text, size=30, fill=INK, weight=400, family="Outfit", anchor=None):
    draw.text(xy, text, font=font(size, weight, family), fill=fill, anchor=anchor)

def tracked(draw, xy, text, size=21, fill=MUTED, spacing=3):
    x, y = xy
    f = font(size, 500, "Inter")
    for char in text:
        draw.text((round(x), y), char, font=f, fill=fill)
        x += draw.textlength(char, font=f) + spacing

def paragraph(draw, xy, text, width=500, size=29, fill=MUTED, leading=42):
    words = text.split()
    line = ""
    x, y = xy
    for word in words:
        test = (line + " " + word).strip()
        if draw.textlength(test, font=font(size)) > width and line:
            txt(draw, (x, y), line, size, fill)
            y += leading
            line = word
        else:
            line = test
    if line:
        txt(draw, (x, y), line, size, fill)
    return y + leading

def pill(draw, xy, text, fill=INK, color=PAPER, size=21, pad=19):
    x, y = xy
    width = int(draw.textlength(text, font=font(size, 500))) + pad * 2
    draw.rounded_rectangle((x, y, x + width, y + 43), radius=21, fill=fill)
    txt(draw, (x + pad, y + 8), text, size, color, 500)
    return width

def arrow(draw, start, end, color=INK, width=3, head=10):
    draw.line([start, end], fill=color, width=width)
    a = math.atan2(end[1] - start[1], end[0] - start[0])
    points = [end,
              (end[0] - head * math.cos(a - .5), end[1] - head * math.sin(a - .5)),
              (end[0] - head * math.cos(a + .5), end[1] - head * math.sin(a + .5))]
    draw.polygon(points, fill=color)

def icon(draw, kind, cx, cy, color=INK, scale=1):
    def p(x, y): return (cx + x * scale, cy + y * scale)
    def ln(points, width=4): draw.line([p(*q) for q in points], fill=color, width=width, joint="curve")
    if kind == "water":
        points = [(0, -30), (-19, -4), (-23, 10), (-16, 26), (0, 31), (16, 26), (23, 10), (19, -4), (0, -30)]
        ln(points)
        ln([(-12, 10), (-8, 18), (-2, 20)], 3)
    elif kind == "palm":
        ln([(-4, 32), (0, -12), (7, -25)])
        for x,y in [(-29,-6),(-26,-24),(-10,-36),(26,-30),(31,-9)]:
            ln([(0,-15),(x*.6,y-5),(x,y)])
    elif kind == "plant":
        ln([(0,32),(0,-31)])
        for x,y in [(-22,-17),(22,-6),(-23,6),(21,18)]:
            ln([(0,y+11),(x,y),(x,y-12)])
    elif kind == "shrimp":
        ln([(26,-20),(8,-29),(-16,-19),(-26,1),(-19,22),(4,25),(18,12),(5,6),(-7,10)])
        ln([(23,-18),(34,-34),(43,-34)], 3)
        for x in [-14,-5,4]: ln([(x,20),(x-5,34)],3)
        draw.ellipse((*p(15,-19),*p(20,-14)),fill=color)
    elif kind == "salt":
        ln([(-33,26),(-9,-16),(8,9),(19,-29),(36,26),(-33,26)])
        ln([(-9,-16),(-9,26),(8,9),(19,26),(19,-29)],3)
    elif kind == "chip":
        draw.rounded_rectangle((*p(-22,-22),*p(22,22)),radius=5,outline=color,width=3)
        for v in [-13,0,13]:
            for a,b in [((-33,v),(-22,v)),((22,v),(33,v)),((v,-33),(v,-22)),((v,22),(v,33))]: ln([a,b],3)

@lru_cache(maxsize=8)
def base(dark=False):
    im = Image.new("RGB", (W, H), INK if dark else BG)
    d = ImageDraw.Draw(im)
    grid = "#24473B" if dark else "#E8EADD"
    for x in range(96, W, 64):
        for y in range(152, H-100, 64):
            d.ellipse((x,y,x+2,y+2),fill=grid)
    # A single open loop mark, with a water droplet at its break.
    d.arc((96,54,136,94),35,325,fill=LIME if dark else INK,width=4)
    d.ellipse((128,63,136,71),fill=LIME if dark else ORANGE)
    tracked(d,(154,61),"LIWA FARMS",26,PAPER if dark else INK,3)
    tracked(d,(1347,68),"PROTOTYPE / FIELD NOTES",17,"#B9CBB5" if dark else MUTED,2)
    d.line((96,126,1824,126),fill="#46604C" if dark else LINE,width=1)
    return im

@lru_cache(maxsize=20)
def mask(w,h,radius=26):
    m=Image.new("L",(w,h)); ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),radius=radius,fill=255)
    return m

def photograph(im, frame, box, zoom=1):
    x,y,w,h=box
    if zoom > 1:
        fw,fh=frame.size
        nw,nh=round(fw/zoom),round(fh/zoom)
        frame=frame.crop(((fw-nw)//2,(fh-nh)//2,(fw+nw)//2,(fh+nh)//2))
    frame=frame.resize((w,h),Image.Resampling.LANCZOS)
    im.paste(frame,(x,y),mask(w,h))
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((x,y,x+w-1,y+h-1),radius=26,outline="#FFFFFF",width=2)

def reveal(scene, t, painter, delay=0, length=.65):
    a=ease((t-delay)/length)
    if a <= 0: return
    layer=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(layer)
    painter(d,round((1-a)*25))
    if a < 1: layer.putalpha(layer.getchannel("A").point(lambda v:round(v*a)))
    scene.paste(layer,(0,0),layer)

def headline(im,s,t,dark=False):
    def paint(d,dy):
        tracked(d,(96,204+dy),s["chapter"],20,LIME if dark else MUTED,2)
        for j,line in enumerate(s["headline"]):
            txt(d,(92,282+j*83+dy),line,72,LIME if dark and j else PAPER if dark else INK,500)
        paragraph(d,(96,493+dy),s["description"],485,29,"#CAD7BD" if dark else MUTED,42)
    reveal(im,t,paint,.15)

def connector(draw, label, label_xy, point, color=LIME):
    x,y=label_xy
    width=int(draw.textlength(label,font=font(24,500)))+36
    start=(x+width/2,y+44)
    draw.line([start,(start[0],point[1]-32),point],fill=color,width=3,joint="curve")
    draw.ellipse((point[0]-11,point[1]-11,point[0]+11,point[1]+11),fill=color,outline=INK,width=3)
    draw.rounded_rectangle((x,y,x+width,y+46),radius=10,fill=INK)
    txt(draw,(x+18,y+8),label,24,PAPER,500)

def footer(im,s,t,index):
    d=ImageDraw.Draw(im)
    dark=s["id"]=="outro"
    names=["PROTOTYPE","CONTROL","ROUTING","FEEDBACK","VISION","LIWA FARMS"]
    width=272
    for i,name in enumerate(names):
        x=96+i*291
        c=LIME if dark else INK
        if i>index: c="#58715D" if dark else "#B3BCAC"
        txt(d,(x,1001),name,17,c,500,"Inter")
        d.rounded_rectangle((x,1035,x+width,1038),radius=1,fill="#46604C" if dark else LINE)
        if i<=index:
            p=1 if i<index else min(1,t/s["duration"])
            d.rounded_rectangle((x,1035,x+max(1,round(width*p)),1038),radius=1,fill=LIME if dark else INK)

def caption(im,absolute):
    for c in BOARD["captions"]:
        if c["start"]<=absolute<c["end"]:
            d=ImageDraw.Draw(im)
            width=int(d.textlength(c["text"],font=font(30,400,"Inter")))
            x=(W-width)//2
            d.rounded_rectangle((x-23,914,x+width+23,970),radius=12,fill=INK)
            txt(d,(x,924),c["text"],30,PAPER,400,"Inter")
            break

def concept(im,s,t,frame):
    d=ImageDraw.Draw(im)
    tracked(d,(96,194),s["chapter"],20,MUTED,2)
    def title(d,dy):
        txt(d,(92,252+dy),"One connected",76,INK,500)
        txt(d,(92,335+dy),"farm system.",76,INK,500)
        pill(d,(99,446+dy),"FULL SYSTEM CONCEPT",fill=LIME,color=INK,size=20)
    reveal(im,t,title,.1)
    photograph(im,frame,(1314,183,486,274),1.02)
    d=ImageDraw.Draw(im)
    pill(d,(1334,202),"TABLETOP PROTOTYPE",fill=INK,size=17)
    nodes=[("water","Well water","Source"),("palm","Palms","Freshest water"),("plant","Salicornia","Salt-tolerant crop"),("shrimp","Brine shrimp","Artemia stage"),("salt","Salt recovery","Final brine")]
    centers=[222,590,958,1326,1694]
    beats=[.6,2.15,3.4,4.65,5.9]
    for i in range(4):
        x1,x2=centers[i]+75,centers[i+1]-75
        d.line((x1,632,x2,632),fill=LINE,width=4)
        p=ease((t-beats[i+1]+.4)/.7)
        if p>0:
            arrow(d,(x1,632),(round(x1+(x2-x1)*p),632),INK,4,12)
        if t>beats[i+1]+.2:
            dx=x1+(x2-x1)*((t*.4-i*.17)%1)
            d.ellipse((dx-5,627,dx+5,637),fill=ORANGE)
    for i,(kind,name,sub) in enumerate(nodes):
        p=ease((t-beats[i])/.65)
        if p<=0:continue
        cx=centers[i]; cy=632+round((1-p)*20)
        active=t>beats[i]+.25
        d.ellipse((cx-66,cy-66,cx+66,cy+66),fill=INK if active else "#E4E9D7")
        icon(d,kind,cx,cy,LIME if active else INK)
        txt(d,(cx,cy+90),name,32,INK,500,anchor="mt")
        txt(d,(cx,cy+133),sub,23,MUTED,400,anchor="mt")
    if t>7.2:
        p=ease((t-7.2)/.8)
        x=96;y=840
        d.rounded_rectangle((x,y,1824,y+50),radius=12,fill="#E3E8D5")
        icon(d,"chip",x+28,y+25,INK,.4)
        txt(d,(x+61,y+10),"Salinity sensing",23,INK,500)
        arrow(d,(x+256,y+26),(x+316,y+26),INK,2,8)
        txt(d,(x+337,y+10),"Routing decisions",23,INK,500)
        txt(d,(1798,y+12),"Concept beyond the pump test shown",20,MUTED,400,anchor="rt")

def compose(s,t,index,frame):
    dark=s["id"]=="outro"
    im=base(dark).copy()
    sid=s["id"]
    if sid=="concept":
        concept(im,s,t,frame)
    elif sid=="outro":
        d=ImageDraw.Draw(im)
        def closing(d,dy):
            tracked(d,(96,214+dy),"FROM PROTOTYPE TO POSSIBILITY",20,"#CAD7BD",2)
            txt(d,(90,300+dy),"Control the flow.",99,PAPER,500)
            txt(d,(90,407+dy),"Close the loop.",99,LIME,500)
            paragraph(d,(99,584+dy),"Liwa Farms",620,39,PAPER)
            paragraph(d,(99,644+dy),"Tabletop prototype / Pump-control demonstration",770,27,"#CAD7BD")
        reveal(im,t,closing,.1,.9)
        photograph(im,frame,(1110,289,690,389),1.01+.02*t/s["duration"])
        d=ImageDraw.Draw(im)
        pill(d,(1132,311),"ACTUAL PROTOTYPE",fill=LIME,color=INK,size=19)
        arrow(d,(99,806),(1778,806),"#709160",3,14)
        for cx,kind in zip([150,535,920,1305,1690],["water","palm","plant","shrimp","salt"]):
            d.ellipse((cx-45,761,cx+45,851),fill=INK,outline="#709160",width=2)
            icon(d,kind,cx,806,LIME,.7)
    else:
        headline(im,s,t)
        zoom=1 if sid=="lcd" else 1.005+.016*t/s["duration"]
        photograph(im,frame,PHOTO_BOX,zoom)
        d=ImageDraw.Draw(im)
        pill(d,(683,223),"ACTUAL PROTOTYPE",fill=INK,size=17)
        # A type-led opener and individual factual callouts over real hardware.
        if sid=="intro":
            def small(d,dy):
                pill(d,(99,694+dy),"ARDUINO + RELAYS + PUMPS",fill=LIME,color=INK,size=19)
                txt(d,(99,757+dy),"A close look at the hardware.",25,MUTED)
            reveal(im,t,small,1.4)
        elif sid=="controller":
            # This scene uses a real held frame. Anchors move with its gentle zoom.
            x,y,w,h=PHOTO_BOX
            def point(nx,ny):return (x+w*(.5+(nx-.5)*zoom),y+h*(.5+(ny-.5)*zoom))
            if t>.9:
                connector(d,"Arduino Uno",(1339,285),point(.494,.550))
            if t>3.6:
                connector(d,"2-channel relay",(703,740),point(.253,.605))
            def chain(d,dy):
                icon(d,"chip",119,723+dy,INK,.65)
                txt(d,(160,706+dy),"Controller",25,INK,500)
                arrow(d,(300,724+dy),(353,724+dy),INK,2,9)
                txt(d,(374,706+dy),"Relay",25,INK,500)
                txt(d,(99,774+dy),"Coordinates / switches",24,MUTED)
            reveal(im,t,chain,1.7)
        elif sid=="pumps":
            def routing(d,dy):
                pill(d,(99,697+dy),"PUMPS + CLEAR TUBING",fill=LIME,color=INK,size=20)
                txt(d,(99,762+dy),"Physical links between stages",25,MUTED)
            reveal(im,t,routing,.8)
            if t>1.4:
                pill(d,(1310,774),"Water-routing model",fill=INK,size=23)
        elif sid=="lcd":
            d.rounded_rectangle((96,666,574,822),radius=20,fill=INK)
            tracked(d,(118,686),"ROUTES SHOWN ON THE LCD",15,"#ADC6A6",2)
            txt(d,(118,724),"1 / Well to Palms",27,LIME,500)
            txt(d,(118,766),"2 / Palms to Salicornia",27,PAPER,400)
            pill(d,(1183,774),"Pump-sequence demonstration",fill=INK,size=21)
    footer(im,s,t,index)
    caption(im,s["start"]+t)
    # Short fades soften the edit while keeping every title readable.
    fade=min(1,t/.22,(s["duration"]-t)/.18)
    if fade<1:
        im=Image.blend(base(dark),im,max(0,fade))
    return im

def get_frame(at):
    data=subprocess.check_output(["ffmpeg","-v","error","-ss",str(at),"-i",str(ASSETS/"prototype-landscape.mp4"),"-frames:v","1","-f","image2pipe","-vcodec","png","-"])
    import io
    return Image.open(io.BytesIO(data)).convert("RGB")

def preview():
    thumbs=[]
    for i,s in enumerate(BOARD["scenes"]):
        t=min(s["duration"]-.5,max(3.3,s["duration"]*.65))
        source=2.4 if s["id"]=="controller" else s["source_start"]+(s["source_end"]-s["source_start"])*t/s["duration"]
        im=compose(s,t,i,get_frame(source))
        im.save(OUT/f'{i+1:02d}-{s["id"]}.png')
        thumbs.append(im.resize((768,432),Image.Resampling.LANCZOS))
    sheet=Image.new("RGB",(1536,1296),BG)
    for i,im in enumerate(thumbs):sheet.paste(im,((i%2)*768,(i//2)*432))
    sheet.save(OUT/"storyboard.jpg",quality=94)
    get_frame(8).save(OUT/"source-still.jpg")
    print(f'Preview: {BOARD["duration"]:.2f}s / six scenes',flush=True)

def audio_mix():
    parts=[]
    rate=48000
    for s in BOARD["scenes"]:
        with wave.open(s["voice_path"],"rb") as reader:
            assert reader.getframerate()==rate and reader.getnchannels()==1
            raw=np.frombuffer(reader.readframes(reader.getnframes()),dtype="<i2").copy()
        pad=np.zeros(round(s["duration"]*rate),dtype="<i2")
        offset=round(.4*rate)
        pad[offset:offset+len(raw)]=raw
        parts.append(pad)
    with wave.open(str(OUT/"narration.wav"),"wb") as writer:
        writer.setparams((1,2,rate,0,"NONE","not compressed"))
        writer.writeframes(np.concatenate(parts).tobytes())

def stamp(t):
    n=round(t*1000);ms=n%1000;sec=n//1000
    return f"{sec//3600:02d}:{sec//60%60:02d}:{sec%60:02d},{ms:03d}"

def render():
    audio_mix()
    srt="\n\n".join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(BOARD["captions"]))+"\n"
    (OUT/"captions.srt").write_text(srt)
    writer=subprocess.Popen(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-preset","fast","-crf","19","-pix_fmt","yuv420p",str(OUT/"picture.mp4")],stdin=subprocess.PIPE)
    for i,s in enumerate(BOARD["scenes"]):
        print("Rendering",s["id"],f'{s["duration"]:.2f}s',flush=True)
        static=s["id"] in ["controller","concept"]
        if static:
            still=get_frame(2.4 if s["id"]=="controller" else 8)
        else:
            stretch=s["duration"]/(s["source_end"]-s["source_start"])
            reader=subprocess.Popen(["ffmpeg","-v","error","-ss",str(s["source_start"]),"-t",str(s["source_end"]-s["source_start"]),"-i",str(ASSETS/"prototype-landscape.mp4"),"-an","-vf",f"setpts={stretch}*(PTS-STARTPTS),fps={FPS},scale=1140:642,tpad=stop_mode=clone:stop_duration=1","-frames:v",str(s["frames"]),"-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
        for n in range(s["frames"]):
            if static:frame=still
            else:
                raw=reader.stdout.read(1140*642*3)
                if len(raw)==1140*642*3:
                    frame=Image.frombytes("RGB",(1140,642),raw)
            writer.stdin.write(compose(s,n/FPS,i,frame).tobytes())
        if not static:
            reader.stdout.close();reader.wait()
    writer.stdin.close()
    if writer.wait()!=0:raise RuntimeError("Picture encoding failed")
    run(["ffmpeg","-v","error","-y","-i",str(OUT/"picture.mp4"),"-i",str(OUT/"narration.wav"),"-map","0:v","-map","1:a","-c:v","copy","-af","loudnorm=I=-16:TP=-1.5:LRA=7","-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart","-metadata","title=Liwa Farms — Prototype Walkthrough","-metadata","comment=AI narration; no music. Pump-sequence footage and full-system concept are distinguished.",str(OUT/"Liwa-Farms-Prototype-Demo.mp4")])
    # A clean poster uses the opener without subtitles.
    s=BOARD["scenes"][0]
    old=BOARD["captions"];BOARD["captions"]=[]
    compose(s,3.5,0,get_frame(8)).save(OUT/"poster.jpg",quality=95)
    BOARD["captions"]=old
    print("Complete:",OUT/"Liwa-Farms-Prototype-Demo.mp4",flush=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--preview",action="store_true")
    args=parser.parse_args()
    prepare()
    preview()
    if not args.preview:render()
