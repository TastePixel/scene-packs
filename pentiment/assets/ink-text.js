export function quillText(c,text,x,y,width,height,color,font='Georgia,serif',weight='bold',fit=false){
  c.save()
  c.font=weight+' '+height+'px '+font
  c.fillStyle=color
  c.translate(x,y)
  const ratio=width/Math.max(1,c.measureText(text).width)
  if(fit==='center'&&ratio>1)c.translate((width-c.measureText(text).width)/2,0)
  c.scale(fit?Math.min(1,ratio):ratio,1)
  c.fillText(text,0,0)
  c.restore()
}
