import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function createLabelTexture({ text, color, background, border }) {
  const fontSize = 46
  const paddingX = 22
  const paddingY = 14
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const font = `800 ${fontSize}px "Segoe UI", system-ui, sans-serif`

  context.font = font
  const textWidth = Math.ceil(context.measureText(text).width)
  canvas.width = textWidth + paddingX * 2
  canvas.height = fontSize + paddingY * 2

  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'

  if (background) {
    context.fillStyle = background
    roundedRect(context, 2, 2, canvas.width - 4, canvas.height - 4, 18)
    context.fill()
  }
  if (border) {
    context.strokeStyle = border
    context.lineWidth = 3
    roundedRect(context, 2, 2, canvas.width - 4, canvas.height - 4, 18)
    context.stroke()
  }

  context.fillStyle = color
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 2)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** Текстовая подпись в виде 3D-спрайта — без DOM-оверлеев над сценой. */
export function Label3D({
  text,
  position = [0, 0, 0],
  color = '#ffffff',
  background = 'rgba(28, 25, 23, 0.78)',
  border = null,
  height = 0.3,
}) {
  const texture = useMemo(
    () => createLabelTexture({ text, color, background, border }),
    [text, color, background, border],
  )

  useEffect(() => () => texture.dispose(), [texture])

  const aspect = texture.image.width / texture.image.height
  return (
    <sprite position={position} scale={[height * aspect, height, 1]} renderOrder={12}>
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  )
}

/** Всплывающая цифра над грядкой: поднимается и плавно растворяется. */
export function FloatingLabel3D({
  text,
  color = '#ffffff',
  createdAt,
  delay = 0,
  baseY = 1.6,
  height = 0.32,
}) {
  const sprite = useRef()
  const texture = useMemo(
    () => createLabelTexture({ text, color, background: null, border: null }),
    [text, color],
  )
  const aspect = texture.image.width / texture.image.height

  useEffect(() => () => texture.dispose(), [texture])

  useFrame(() => {
    if (!sprite.current) return
    const elapsed = Date.now() - createdAt - delay
    if (elapsed < 0) {
      sprite.current.material.opacity = 0
      return
    }
    const t = Math.min(1, elapsed / 1300)
    const fade = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88
    sprite.current.material.opacity = Math.max(0, fade)
    sprite.current.position.y = baseY + t * 0.9
    const size = height * (0.85 + 0.15 * Math.min(1, t * 6))
    sprite.current.scale.set(size * aspect, size, 1)
  })

  return (
    <sprite ref={sprite} position={[0, baseY, 0]} scale={[height * aspect, height, 1]} renderOrder={20}>
      <spriteMaterial
        map={texture}
        transparent
        opacity={0}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  )
}
