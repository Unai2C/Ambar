// =============================================================================
// Juego: Colecta las Gemas Ámbar
// Encuentra y recoge las 10 gemas brillantes esparcidas por la escena.
// ¡Haz clic en las esferas doradas para colectarlas!
// =============================================================================

const TOTAL_GEMS = 10

// --- Estado del Juego ---
let gemsCollected = 0
const collectedGems = new Set<Entity>()

// --- Posiciones de las Gemas (distribuidas por toda la escena 160x160m) ---
const GEM_POSITIONS: Vector3[] = [
  new Vector3(15, 1.3, 15),    // Esquina SW
  new Vector3(80, 1.3, 12),    // Sur centro
  new Vector3(145, 1.3, 15),   // Esquina SE
  new Vector3(12, 1.3, 80),    // Oeste centro
  new Vector3(148, 1.3, 80),   // Este centro
  new Vector3(15, 1.3, 145),   // Esquina NW
  new Vector3(80, 1.3, 148),   // Norte centro
  new Vector3(145, 1.3, 145),  // Esquina NE
  new Vector3(35, 1.3, 45),    // Interior SW
  new Vector3(125, 1.3, 115),  // Interior NE
]

// --- Material de las Gemas: color ámbar brillante ---
const gemMaterial = new Material()
gemMaterial.albedoColor = new Color4(1.0, 0.6, 0.05, 1.0)
gemMaterial.emissiveColor = new Color3(1.0, 0.45, 0.0)
gemMaterial.emissiveIntensity = 3.0
gemMaterial.metallic = 0.4
gemMaterial.roughness = 0.15

// --- UI del Juego ---
const gemGameCanvas = new UICanvas()

// Marcador de gemas colectadas
const gemScoreText = new UIText(gemGameCanvas)
gemScoreText.value = `GEMAS AMBAR:  0 / ${TOTAL_GEMS}`
gemScoreText.color = new Color4(1.0, 0.75, 0.05, 1)
gemScoreText.fontSize = 20
gemScoreText.hAlign = 'left'
gemScoreText.vAlign = 'top'
gemScoreText.positionX = 20
gemScoreText.positionY = -20
gemScoreText.outlineWidth = 0.2
gemScoreText.outlineColor = new Color4(0, 0, 0, 1)

// Sugerencia para el jugador
const gemHintText = new UIText(gemGameCanvas)
gemHintText.value = 'Busca y recoge las esferas doradas brillantes'
gemHintText.color = new Color4(1, 1, 1, 0.8)
gemHintText.fontSize = 14
gemHintText.hAlign = 'left'
gemHintText.vAlign = 'top'
gemHintText.positionX = 20
gemHintText.positionY = -50
gemHintText.outlineWidth = 0.15
gemHintText.outlineColor = new Color4(0, 0, 0, 1)

// Mensaje de victoria
const gemWinText = new UIText(gemGameCanvas)
gemWinText.value = ''
gemWinText.color = new Color4(1.0, 0.85, 0.1, 1)
gemWinText.fontSize = 30
gemWinText.hAlign = 'center'
gemWinText.vAlign = 'center'
gemWinText.positionX = 0
gemWinText.positionY = 20
gemWinText.outlineWidth = 0.2
gemWinText.outlineColor = new Color4(0, 0, 0, 1)
gemWinText.visible = false

const gemWinSubText = new UIText(gemGameCanvas)
gemWinSubText.value = ''
gemWinSubText.color = new Color4(1, 1, 1, 0.9)
gemWinSubText.fontSize = 18
gemWinSubText.hAlign = 'center'
gemWinSubText.vAlign = 'center'
gemWinSubText.positionX = 0
gemWinSubText.positionY = -20
gemWinSubText.outlineWidth = 0.15
gemWinSubText.outlineColor = new Color4(0, 0, 0, 1)
gemWinSubText.visible = false

// --- Actualizar UI ---
function updateGemScore() {
  gemScoreText.value = `GEMAS AMBAR:  ${gemsCollected} / ${TOTAL_GEMS}`

  if (gemsCollected >= TOTAL_GEMS) {
    gemHintText.visible = false
    gemWinText.visible = true
    gemWinText.value = '¡FELICIDADES!'
    gemWinSubText.visible = true
    gemWinSubText.value = '¡Colectaste todas las Gemas Ambar de la escena!'
  }
}

// --- Crear una Gema ---
function spawnGem(index: number, position: Vector3): Entity {
  const gem = new Entity(`ambar_gem_${index}`)
  engine.addEntity(gem)

  gem.addComponent(
    new Transform({
      position: position.clone(),
      rotation: Quaternion.Euler(0, (index * 36) % 360, 15),
      scale: new Vector3(0.55, 0.55, 0.55),
    })
  )

  gem.addComponent(new SphereShape())
  gem.addComponent(gemMaterial)

  gem.addComponent(
    new OnPointerDown(
      () => {
        if (collectedGems.has(gem)) return

        engine.removeEntity(gem)
        collectedGems.add(gem)
        gemsCollected++
        updateGemScore()
      },
      {
        button: ActionButton.POINTER,
        hoverText: `Recoger Gema Ambar (${gemsCollected + 1}/${TOTAL_GEMS})`,
        distance: 10,
      }
    )
  )

  return gem
}

// --- Inicializar Gemas ---
const gemEntities: Entity[] = []

for (let i = 0; i < TOTAL_GEMS; i++) {
  gemEntities.push(spawnGem(i, GEM_POSITIONS[i]))
}

// --- Sistema de Animación: las gemas giran y flotan ---
class GemAnimationSystem implements ISystem {
  private elapsed = 0

  update(dt: number) {
    this.elapsed += dt

    for (let i = 0; i < gemEntities.length; i++) {
      const gem = gemEntities[i]
      if (collectedGems.has(gem)) continue

      const transform = gem.getComponent(Transform)
      const baseY = GEM_POSITIONS[i].y

      // Rotación continua
      transform.rotation = Quaternion.Euler(
        12 * Math.sin(this.elapsed * 0.7 + i),
        this.elapsed * 85,
        0
      )

      // Flotación suave
      transform.position.y = baseY + Math.sin(this.elapsed * 1.4 + i * 0.9) * 0.22
    }
  }
}

engine.addSystem(new GemAnimationSystem())
