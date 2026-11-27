import { useGLTF } from '@react-three/drei'
import { useEffect } from 'react'
import * as THREE from 'three'

export default function Sneaker({ color }) {

  const { scene } = useGLTF('/models/sneaker.glb')

  useEffect(() => {

    scene.traverse((child) => {

      if (child.isMesh) {

        child.material = child.material.clone()

        child.material.color.set(color)

      }

    })

  }, [scene, color])

  return (
    <primitive
      object={scene}
      scale={0.8}
      position={[0, 0, 0]}
    />
  )
}