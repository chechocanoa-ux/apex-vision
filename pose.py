"""APEX Vision. Pose 2D de un palista por toma."""
import argparse, csv, math, subprocess
from pathlib import Path
import cv2
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions

def angle(a,b,c):
    if None in (a,b,c) or min(math.dist(a,b),math.dist(b,c)) < 2:
        return ''
    x,y = (math.atan2(q[1]-b[1],q[0]-b[0]) for q in (a,c))
    return round(math.degrees(math.acos(math.cos(x-y))),1)

def detector(model,video):
    mode = vision.RunningMode
    return vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(
        base_options=BaseOptions(model_asset_path=str(model)),
        running_mode=mode.VIDEO if video else mode.IMAGE,
        min_pose_detection_confidence=.35))

def analyze(frame,model,ms=None):
    h,w=frame.shape[:2]
    image=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(frame,cv2.COLOR_BGR2RGB))
    result=model.detect(image) if ms is None else model.detect_for_video(image,ms)
    row={'pose':int(bool(result.pose_landmarks))}
    for i,(side,color) in enumerate([('I',(180,235,45)),('D',(60,185,255))]):
        points=[]
        for name,idx in zip(['muneca','codo','hombro','cadera'],[15,13,11,23]):
            p=result.pose_landmarks[0][idx+i] if row['pose'] else None
            ok=p and min(p.visibility,p.presence)>=.65 and 0<=p.x<1 and 0<=p.y<1
            point=(int(p.x*w),int(p.y*h)) if ok else None
            points.append(point)
            for key,value in zip(['x','y','vis'],[*(point or ('','')),round(p.visibility,3) if p else '']):
                row[f'{side}_{name}_{key}']=value
        for a,b in zip(points,points[1:]):
            if a and b: cv2.line(frame,a,b,color,2,cv2.LINE_AA)
        for p in points:
            if p: cv2.circle(frame,p,4,color,-1,cv2.LINE_AA)
        row[side+'_codo']=angle(*points[:3])
        row[side+'_hombro']=angle(*points[1:])
    return row

def run(src,model,out):
    cap=cv2.VideoCapture(src)
    fps=cap.get(cv2.CAP_PROP_FPS)
    if not fps>0: raise ValueError('Sin FPS válido')
    proc=None
    n=0
    with detector(model,True) as det,open(out+'.csv','w',newline='') as f:
        try:
            while True:
                ok,frame=cap.read()
                if not ok: break
                h,w=frame.shape[:2]
                row=dict(frame=n,t_s=round(n/fps,5),**analyze(frame,det,round(n*1000/fps)))
                if not n:
                    writer=csv.DictWriter(f,fieldnames=row.keys())
                    writer.writeheader()
                    proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h+100}','-r',str(fps),'-i','-','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-movflags','+faststart',out+'.mp4'],stdin=subprocess.PIPE)
                writer.writerow(row)
                panel=cv2.copyMakeBorder(frame,42,58,0,0,cv2.BORDER_CONSTANT,value=(35,24,11))
                def label(s,x,y,col):
                    cv2.putText(panel,s,(x,y),0,min(.58,w/1250),col,1,cv2.LINE_AA)
                label(f'APEX  /  VISION    +    POSE 2D                 {n/fps:.2f} s    |    #{n}',16,27,(245,245,245))
                for i,(k,clr) in enumerate([('I',(180,235,45)),('D',(60,185,255))]):
                    label(f"{k}   Codo {row[k+'_codo'] or '--'}   Hombro {row[k+'_hombro'] or '--'}",12+i*w//2,h+67,clr)
                label('Grados proyectados    /    -- sin lectura    /    verificar lados',12,h+90,(200,200,200))
                proc.stdin.write(panel.tobytes())
                n+=1
        finally:
            cap.release()
            if proc:
                proc.stdin.close()
                if proc.wait(): raise RuntimeError('Error al generar MP4')
    if not n: raise ValueError('Sin fotogramas')
    print(n,'fotogramas')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('video')
    parser.add_argument('--model',default='full.task')
    parser.add_argument('--out',default='resultado')
    args=parser.parse_args()
    if Path(args.video).resolve()==Path(args.out+'.mp4').resolve(): parser.error('Usa otro nombre de salida')
    run(args.video,args.model,args.out)
