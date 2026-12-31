export function asset(label, draw, file, bounds, colors={}, actions=[]) {
  return {label, draw, file:'assets/'+file+'.js', exportName:draw.name, bounds, colors, actions}
}
