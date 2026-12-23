/** Trim only near-uniform outer margins; retain complex photographic backgrounds. */
export function bookImageBounds(image: CanvasImageSource, width: number, height: number) {
  const full = { x: 0, y: 0, width, height };
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 192;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return full;
  try {
    ctx.drawImage(image, 0, 0, 128, 192);
    const pixels = ctx.getImageData(0, 0, 128, 192).data;
    // Transparent product photos can have margins wider than 30% per side.
    // Detect the opaque book itself before applying uniform-background trimming.
    let opaqueLeft=128, opaqueRight=-1, opaqueTop=192, opaqueBottom=-1;
    let transparent = 0;
    for (let y=0;y<192;y++) for (let x=0;x<128;x++) {
      const alpha = pixels[(y*128+x)*4+3]!;
      if (alpha < 12) transparent++;
      if (alpha >= 200) { opaqueLeft=Math.min(opaqueLeft,x); opaqueRight=Math.max(opaqueRight,x); opaqueTop=Math.min(opaqueTop,y); opaqueBottom=Math.max(opaqueBottom,y); }
    }
    if (transparent > 128*192*.02 && opaqueRight > opaqueLeft && opaqueBottom > opaqueTop) {
      return { x:opaqueLeft/128*width, y:opaqueTop/192*height, width:(opaqueRight-opaqueLeft+1)/128*width, height:(opaqueBottom-opaqueTop+1)/192*height };
    }
    const background = [pixels[0]!, pixels[1]!, pixels[2]!];
    const blank = (x: number, y: number) => {
      const i = (y * 128 + x) * 4;
      return pixels[i + 3]! < 12 || background.every((value, c) => Math.abs(value - pixels[i + c]!) < 12);
    };
    let left=0, right=127, top=0, bottom=191;
    while(left<38 && Array.from({length:192},(_,y)=>blank(left,y)).every(Boolean)) left++;
    while(right>89 && Array.from({length:192},(_,y)=>blank(right,y)).every(Boolean)) right--;
    while(top<38 && Array.from({length:128},(_,x)=>blank(x,top)).every(Boolean)) top++;
    while(bottom>153 && Array.from({length:128},(_,x)=>blank(x,bottom)).every(Boolean)) bottom--;
    return { x:left/128*width, y:top/192*height, width:(right-left+1)/128*width, height:(bottom-top+1)/192*height };
  } catch { return full; }
}

/** Match antialiased/transparent spine corners to real cloth instead of ivory padding. */
export function bookImageBacking(image: CanvasImageSource, bounds: { x: number; y: number; width: number; height: number }, fallback: string) {
  const canvas=document.createElement('canvas'); canvas.width=64; canvas.height=128;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}); if(!ctx)return fallback;
  ctx.drawImage(image,bounds.x,bounds.y,bounds.width,bounds.height,0,0,64,128);
  const pixels=ctx.getImageData(0,0,64,128).data;
  const samples: number[][]=[];
  for(let y=4;y<124;y+=6)for(const x of [4,59]){const offset=(y*64+x)*4;if(pixels[offset+3]!>=200)samples.push([pixels[offset]!,pixels[offset+1]!,pixels[offset+2]!]);}
  samples.sort((a,b)=>(a[0]!+a[1]!+a[2]!)-(b[0]!+b[1]!+b[2]!));
  const sample=samples[Math.floor(samples.length*.2)];
  return sample ? '#'+sample.map(value=>value.toString(16).padStart(2,'0')).join('') : fallback;
}
