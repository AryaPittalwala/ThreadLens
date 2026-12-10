import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const COLORS = ['#FF6A13', '#FF8A3D', '#FFB020', '#FFD2B0']

function Confetti3D() {
  const hostRef = useRef(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))
    renderer.setSize(window.innerWidth, window.innerHeight)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    )
    camera.position.z = 12

    const count = window.innerWidth < 800 ? 40 : 90
    const geometry = new THREE.PlaneGeometry(0.18, 0.3)
    const material = new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.76,
    })
    const pieces = new THREE.InstancedMesh(geometry, material, count)
    const transform = new THREE.Object3D()
    const particles = []
    let halfHeight = 12 * Math.tan((Math.PI * 60) / 360)
    let halfWidth = halfHeight * camera.aspect

    for (let i = 0; i < count; i += 1) {
      const spawnX = Math.random() * 2 - 1
      particles.push({
        x: spawnX * halfWidth,
        y: (Math.random() * 2 - 1) * halfHeight,
        z: -8 + Math.random() * 12,
        spawnX,
        spawnOffset: Math.random() * 2,
        fall: 0.18 + Math.random() * 0.34,
        tumbleX: (Math.random() - 0.5) * 1.5,
        tumbleY: (Math.random() - 0.5) * 1.5,
        tumbleZ: (Math.random() - 0.5) * 1.5,
        phase: Math.random() * Math.PI * 2,
      })
      pieces.setColorAt(
        i,
        new THREE.Color(COLORS[Math.floor(Math.random() * COLORS.length)]),
      )
    }

    scene.add(pieces)

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    let animationFrame = 0
    let previousTime = 0
    let elapsed = 0
    let mouseX = 0
    let mouseY = 0
    let cameraX = 0
    let cameraY = 0
    let heroVisible = true

    function resize() {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      halfHeight = 12 * Math.tan((Math.PI * 60) / 360)
      halfWidth = halfHeight * camera.aspect
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    function trackPointer(event) {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1
      mouseY = (event.clientY / window.innerHeight) * 2 - 1
    }

    function renderFrame(time) {
      const delta = Math.min((time - previousTime) / 1000, 0.05)
      previousTime = time
      elapsed += delta

      cameraX += (mouseX * 0.32 - cameraX) * 0.04
      cameraY += (-mouseY * 0.2 - cameraY) * 0.04
      camera.position.x = cameraX
      camera.position.y = cameraY
      camera.lookAt(0, 0, 0)

      for (let i = 0; i < count; i += 1) {
        const particle = particles[i]
        particle.y -= particle.fall * delta
        if (particle.y < -halfHeight - 0.5) {
          particle.y = halfHeight + 0.5 + particle.spawnOffset
          particle.x = particle.spawnX * halfWidth
        }

        transform.position.set(
          particle.x + Math.sin(elapsed * 0.7 + particle.phase) * 0.35,
          particle.y,
          particle.z,
        )
        transform.rotation.set(
          elapsed * particle.tumbleX,
          elapsed * particle.tumbleY,
          elapsed * particle.tumbleZ,
        )
        transform.updateMatrix()
        pieces.setMatrixAt(i, transform.matrix)
      }

      pieces.instanceMatrix.needsUpdate = true
      renderer.render(scene, camera)
      if (!reducedMotion && heroVisible) {
        animationFrame = window.requestAnimationFrame(renderFrame)
      } else {
        animationFrame = 0
      }
    }

    const hero = document.querySelector('.landing-hero')
    let observer
    if (hero && 'IntersectionObserver' in window) {
      heroVisible = false
      observer = new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting
        if (reducedMotion) return
        if (!heroVisible) {
          window.cancelAnimationFrame(animationFrame)
          animationFrame = 0
        } else if (!animationFrame) {
          animationFrame = window.requestAnimationFrame(renderFrame)
        }
      })
      observer.observe(hero)
    }

    window.addEventListener('resize', resize)
    if (!reducedMotion) window.addEventListener('mousemove', trackPointer)
    if (reducedMotion) {
      renderFrame(0)
    } else if (heroVisible) {
      animationFrame = window.requestAnimationFrame(renderFrame)
    }

    return () => {
      window.cancelAnimationFrame(animationFrame)
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', trackPointer)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} className="confetti-layer" aria-hidden="true" />
}

export default Confetti3D
