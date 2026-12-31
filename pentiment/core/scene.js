// Synchronous API for the editor and applications that already have the full catalog.
import { catalog, houseParts } from '../catalog.js'
import { checkScene } from './validation.js'
import { prepareItems, createPainter, drawItem } from './compose.js'

export { drawItem }

export function validateScene(scene) {
  return checkScene(scene,catalog,houseParts)
}

export function prepareScene(scene) {
  return prepareItems(validateScene(scene),catalog)
}

export function compileScene(scene) {
  return createPainter(validateScene(scene),catalog)
}
