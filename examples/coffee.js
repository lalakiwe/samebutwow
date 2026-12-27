// A three-colour print with a moving sun, a hand mill and a glass pour-over.
SAMEBUTWOW_SCENE = {
  camera: false,
  drawBeat(c, s) {
    const { sin, cos, PI } = Math;
    const { t, p, index, area } = s;
    const ink = "#202e35", paper = "#fff0cf", jade = "#167870", mint = "#8fc8a2";
    const red = "#ee4930", wine = "#a12d27", yolk = "#ffb43d", bean = "#6c3024";
    const at = (x,y,angle,scale,draw) => {
      c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale); draw(); c.restore();
    };
    function paint(path, fill, stroke = ink, width = 6) {
      if (fill) { c.fillStyle = fill; c.fill(path); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(path); }
    }
    const path = (d,...style) => paint(new Path2D(d),...style);
    function oval(x,y,w,h,...style) {
      const e = new Path2D();
      e.ellipse(x,y,w,h,0,0,PI*2); paint(e,...style);
    }
    function rect(x,y,w,h,r,...style) {
      const box = new Path2D(); box.roundRect(x,y,w,h,r); paint(box,...style);
    }
    function seed(x,y,angle,k) {
      at(x,y,angle,k,()=>{
        oval(0,0,22,15,bean,ink,4);
        path("M-19 0 C-2 -13 3 12 19 0",null,yolk,3);
        path("M-13 -7 Q-8 -11 -3 -10",null,paper,2);
      });
    }
    function spark(x,y,k) {
      at(x,y,0,k,()=>path("M0 -27 Q3 -3 18 0 Q3 2 0 27 Q-3 2 -18 0 Q-3 -3 0 -27",paper,ink,3));
    }
    function sprig(x,y,a,scale) {
      at(x,y,a,scale,()=>{
        path("M0 0 Q65 -95 23 -258",null,ink,5);
        for (let i=0;i<6;i++) {
          const side = i%2 ? 1 : -1;
          at(24+12*sin(i*.6),-62-i*33,side*(1.3-i*.09)+.05*sin(i+3*t),1-i*.049,()=>{
            path("M0 0 Q-63 -49 0 -124 Q59 -52 0 0",i%3 ? jade : mint,ink,4);
            path("M0 0 L0 -98 M0 -33 L-17 -53 M0 -53 L16 -70",null,paper,2.7);
          });
        }
        for (let i=0;i<4;i++) oval(29+i%2*19,-100-i*14,12,13,red,ink,3);
      });
    }

    // Fit the vertical composition between the player's heading and subtitles.
    c.save();
    c.translate(area.cx,area.cy);
    const scale = Math.min(area.w/620,area.h/716);
    c.scale(scale,scale); c.translate(-360,-564);
    c.lineJoin = c.lineCap = "round";
    rect(-1600,-1200,4000,4000,0,paper,null);
    const sunY = 679 - 42*t/10;
    oval(360,sunY,263,263,yolk,null);
    for (let i=0;i<34;i++) {
      const a = i*PI/17 + .045*t;
      const r = 277 + 7*sin(2*t+i);
      s.stroke([[360+cos(a)*r,sunY+sin(a)*r],[360+cos(a)*(r+22),sunY+sin(a)*(r+22)]],
        {color:red,width:4,seed:i});
    }
    for (let i=0;i<3;i++) {
      at(i===1?581-18*t:66+i*255+15*t,413+77*i,0,.8,()=>{
        path("M-86 0 Q-80 -23 -56 -22 C-52 -64 -2 -69 7 -30 Q49 -51 60 -13 Q83 -13 88 0Z",paper,ink,4);
        path("M-54 15 H8 M26 15 H51",null,ink,3);
      });
    }
    path("M-1600 600 Q-20 499 270 686 Q588 518 900 575 L1900 800 V1400 H-1600Z",mint,null);
    path("M-1600 682 Q70 571 340 755 Q616 578 1900 658 V1400 H-1600Z",jade,null);
    for (let y=640;y<810;y+=11) {
      for (let x=0;x<720;x+=11) {
        if (y>687+40*sin(x/100)) oval(x+y%2*5,y,2,2,"#11363550",null);
      }
    }
    sprig(-18,824,.24+.045*sin(t*2),1.18);
    sprig(747,824,-.56+.035*cos(t*2),1.21);
    rect(-1600,803,4000,1500,0,"#f69565",ink,5);
    for (let i=-16;i<17;i++) {
      const x=360+i*76;
      path("M"+x+" 805 l"+(i*105)+" 575",null,"#d9403438",33);
    }
    for (let i=0;i<10;i++) rect(-1600,823+55*i+i*i*2,4000,26+i,0,"#d9323038",null);
    oval(364,849,243,39,"#9e3027aa",null);
    // Each crank end travels on the same projected circle around the shaft.
    if (index===0) {
      const a=t*5, x=159*cos(a), y=29*sin(a);
      at(360,809,.012*sin(2*a),1,()=>{
        rect(-139,-215,278,248,27,red);
        rect(-119,-180,238,190,19,wine,ink,4);
        rect(-105,-170,210,164,16,paper,ink,4);
        for (let i=0;i<8;i++) rect(-78+i*22,-99,6,62,3,yolk,null);
        oval(0,-130,27,20,ink);
        oval(0,-137,19,15,yolk,ink,4);
        rect(-152,-226,304,26,10,jade);
        rect(-149,18,298,24,9,jade);
        path("M-119 -343 Q-112 -256 -46 -227 H46 Q112 -256 119 -343Z",ink);
        path("M-88 -315 Q-70 -257 -23 -240 H15 Q-40 -272 -50 -315Z",jade,null);
        oval(0,-340,121,27,yolk);
        oval(0,-341,100,17,bean,ink,4);
        for (let i=0;i<9;i++) {
          const v=(p*2.4+i*.137)%1;
          seed((i%2?1:-1)*(113-75*v),-458+118*v*v,3*v+i,.74);
        }
        rect(-10,-416,20,97,9,yolk);
        path("M0 -411 L"+x+" "+(-411+y),null,ink,18);
        path("M0 -413 L"+x+" "+(-413+y),null,paper,7);
        oval(0,-412,14,11,yolk,ink,4);
        rect(x-19,y-464,38,58,17,jade,ink,5);
      });
    } else if (index===1) {
      // A rising liquid surface is clipped to the inner glass wall.
      path("M440 643 C621 601 578 797 475 799",null,ink,32);
      path("M440 643 C621 601 578 797 475 799",null,paper,18);
      const glass = new Path2D("M277 597 H443 Q425 650 495 767 Q533 848 431 851 H289 Q187 848 225 767 Q295 650 277 597Z");
      paint(glass,"#fff5d9df",ink,7);
      c.save(); c.clip(glass);
      const level=824-123*p;
      rect(178,level,367,170,0,bean,null);
      oval(360,level,148,16,ink,yolk,5);
      for(let i=0;i<4;i++){
        const f=(t*2.4+i*.25)%1;
        oval(360,level-2,6+63*f,1+9*f,null,paper,2*(1-f));
        oval(360,619+(level-625)*f*f,5,10,bean,null);
      }
      path("M253 748 Q225 798 249 814 M269 712 L262 727",null,"#fffaf0",10);
      c.restore();
      path("M207 475 L300 596 H420 L513 475Z",red);
      for(let i=-4;i<=4;i++){
        path("M"+(360+29*i)+" 478 L"+(360+12*i)+" 590",null,i%2?wine:yolk,7);
      }
      rect(246,584,228,25,9,jade);
      oval(360,476,154,32,paper);
      oval(360,479,133,20,bean,ink,4);
      const pour=35*sin(t*4);
      at(pour,0,0,1,()=>{
        path("M360 369 Q352 422 360 476",null,ink,12);
        path("M360 369 Q352 422 360 476",null,paper,6);
        path("M890 416 C525 580 495 320 353 371 L350 357 C504 265 565 497 890 260",jade,ink,6);
        path("M366 358 Q431 333 490 401",null,mint,6);
        for(let i=1;i<=3;i++) oval(360,477,i*11+sin(t*7)*4,i*3,null,yolk,2);
      });
    } else {
      const bob = 7*sin(p*PI);
      at(336,756-bob,0,1+.045*p,()=>{
        oval(9,79,222,44,paper);
        oval(9,74,184,31,null,red,5);
        oval(163,-63,80,72,red);
        oval(164,-63,49,43,yolk);
        path("M-171 -135 Q-169 52 -57 70 H57 Q169 52 171 -135Z",red);
        path("M-151 -93 Q-131 39 -41 59 Q-116 26 -115 -88Z",wine,null);
        oval(0,-137,171,47,paper);
        oval(0,-133,149,32,bean,ink,4);
        for(let i=0;i<3;i++) {
          const v=(t*.74+i*.33)%1;
          oval(0,-133,25+112*v,4+23*v,null,"#ffb43db0",4*(1-v));
        }
        for(let i=-1;i<=1;i++) {
          const x=i*51;
          const sway=31*sin(3*t+i);
          path("M"+x+" -157 c"+(-sway)+" -50 "+(sway*2)+" -68 2 -120 s15 -72 "+sway+" -107",null,paper,12);
        }
        // Smiling sun seal and blinking eyes.
        oval(0,-17,49,49,yolk,ink,4);
        for(const x of [-17,17]) oval(x,-24,4,1+8*Math.min(1,Math.abs(p-.56)*25),ink,null);
        path("M-15 -6 Q0 13 15 -6",null,ink,5);
      });
    }
    seed(119,876,-.47,.95); seed(168,856,.88,.74); seed(565,875,.48,1);
    spark(112,531,1+.3*sin(5*t)); spark(584,616,.84+.28*cos(4*t));
    spark(553,328,.64+.22*sin(t*6));
    // Static paper grain avoids temporal noise in the encoded clip.
    if (!this.grain) {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 192;
      const g = tile.getContext("2d");
      let n = 81;
      for(let i=0;i<192*192;i++){
        n=(1664525*n+1013904223)>>>0;
        g.fillStyle = n>2147483647 ? "#592b160b" : "#fffffa0b";
        g.fillRect(i%192,Math.floor(i/192),1,1);
      }
      this.grain=tile;
    }
    c.fillStyle=c.createPattern(this.grain,"repeat");
    c.fillRect(-1600,-1200,4000,4000);
    c.restore();
    s.text(["Grind.", "Pour.", "Enjoy."][index],area.cx,area.y+96*scale,
      {size:94*scale,font:"Georgia, serif",color:ink,progress:Math.min(1,.7+p*3)});
  }
};
