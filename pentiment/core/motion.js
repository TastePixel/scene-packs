import { Draft } from './drawing.js'

// Both actors work in world coordinates until their final display offsets.
export const cycleSeconds=11
export function gesture(seconds){
  const t=(seconds%cycleSeconds+cycleSeconds)%cycleSeconds
  const step=(a,b)=>Draft.ease((t-a)/(b-a))
  // Release the paw before moving the wrist away. Bring the wrist back first.
  const offer=1-step(2.35,3.18)+step(8.45,9.42)
  const reach=1-step(3.15,4.70)+step(7.09,8.44)
  const stand=step(3.52,5.1)-step(6.35,7.96)
  const foot=step(4.29,5.19)-step(6.26,7.21)
  const lean=step(3.23,3.94)-step(3.94,4.92)+step(6.35,7.1)-step(7.1,7.98)
  const shake=step(.14,.66)-step(.69,1.29)+.64*(step(1.39,1.77)-step(1.77,2.2))+step(9.44,10.08)-step(10.08,10.83)
  const palm=Draft.point(908-1.65*shake,837-9*shake)
  return {time:t,offer,palm,reach,foot,stand,lean,shake,bones:false}
}
