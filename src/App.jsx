import { useState, useRef, useLayoutEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import {
OrbitControls,
Environment,
ContactShadows,
useGLTF,
Html
} from '@react-three/drei'
import { AnimatePresence, motion } from 'framer-motion'
import gsap from 'gsap'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// -----------------------------
// SHOPPING CART STORE
// -----------------------------

const useCartStore = create(
persist(
(set) => ({
cart: [],
isOpen: false,

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),

  addToCart: (product) => set((state) => {
    const key = `${product.id}-${product.color}`

    const existing = state.cart.find(
      item => `${item.id}-${item.color}` === key
    )

    return {
      cart: existing
        ? state.cart.map(item =>
            `${item.id}-${item.color}` === key
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...state.cart, { ...product, quantity: 1 }],
      isOpen: true
    }
  }),

  removeFromCart: (id, color) => set(state => ({
    cart: state.cart.filter(
      item => !(item.id === id && item.color === color)
    )
  })),

  updateQuantity: (id, color, quantity) => set(state => ({
    cart: state.cart
      .map(item =>
        item.id === id && item.color === color
          ? { ...item, quantity }
          : item
      )
      .filter(item => item.quantity > 0)
  }))
}),
{ name: 'nova-cart' }

)
)

// -----------------------------
// PRODUCT DATA
// -----------------------------

const products = [
{
id: 1,
name: 'NOVA X-01',
category: 'Performance',
price: 149,
description: 'Engineered for movement. Designed for the future.'
},
{
id: 2,
name: 'NOVA AIR',
category: 'Lifestyle',
price: 129,
description: 'Everyday comfort meets futuristic design.'
},
{
id: 3,
name: 'NOVA PRO',
category: 'Running',
price: 179,
description: 'Performance without boundaries.'
}
]

// -----------------------------
// 3D SNEAKER
// -----------------------------

function Sneaker({ color }) {
const { scene } = useGLTF('/models/sneaker.glb')

const model = useRef()

useLayoutEffect(() => {
const ctx = gsap.context(() => {
gsap.fromTo(
model.current.scale,
{ x: 0, y: 0, z: 0 },
{
x: 0.8,
y: 0.8,
z: 0.8,
duration: 1.5,
ease: 'power3.out'
}
)
})

return () => ctx.revert()

}, [])

return (
<primitive
ref={model}
object={scene.clone(true)}
position={[0, 0, 0]}
scale={0.8}
/>
)
}

function Loader() {
return (
<Html center>
<p className="text-white whitespace-nowrap">
Loading 3D product...
</p>
</Html>
)
}

// -----------------------------
// NAVBAR
// -----------------------------

function Navbar() {
const cart = useCartStore(state => state.cart)
const openCart = useCartStore(state => state.openCart)

const count = cart.reduce(
(total, item) => total + item.quantity,
0
)

return (
<nav className="relative z-20 flex items-center justify-between px-6 md:px-12 py-7">

  <a href="#home" className="text-2xl font-black tracking-widest">
    NOVA.
  </a>

  <div className="hidden md:flex gap-10 text-sm text-gray-400">
    <a href="#home" className="hover:text-white transition">Home</a>
    <a href="#collection" className="hover:text-white transition">Collections</a>
    <a href="#about" className="hover:text-white transition">About</a>
  </div>

  <button
    onClick={openCart}
    className="border border-white/30 px-6 py-2 rounded-full text-sm hover:bg-white hover:text-black transition"
  >
    Cart ({count})
  </button>

</nav>

)
}

// -----------------------------
// COLOUR PICKER
// -----------------------------

function ColorPicker({ color, setColor }) {
const colors = [
'#8b5cf6',
'#ffffff',
'#ef4444',
'#111111'
]

return (
<div className="flex gap-4 mt-6">

  {colors.map(item => (
    <button
      key={item}
      onClick={() => setColor(item)}
      aria-label={`Select ${item} colour`}
      className={`w-9 h-9 rounded-full border-2 transition ${
        color === item
          ? 'border-purple-400 scale-110'
          : 'border-white/30'
      }`}
      style={{ backgroundColor: item }}
    />
  ))}

</div>

)
}

// -----------------------------
// HERO SECTION
// -----------------------------

function Hero() {
const [color, setColor] = useState('#8b5cf6')

const title = useRef()
const details = useRef()

const addToCart = useCartStore(state => state.addToCart)

useLayoutEffect(() => {
const ctx = gsap.context(() => {
const tl = gsap.timeline()

  tl.from(title.current, {
    y: 80,
    opacity: 0,
    duration: 1.2,
    ease: 'power4.out'
  })

  tl.from(details.current, {
    y: 30,
    opacity: 0,
    duration: 0.8
  }, '-=0.6')
})

return () => ctx.revert()

}, [])

const product = {
...products[0],
color
}

return (
<section
id="home"
className="grid md:grid-cols-2 items-center min-h-[85vh] px-6 md:px-16"
>

  <div className="relative z-10">

    <p className="text-purple-400 uppercase tracking-[5px] text-xs mb-6">
      Future of footwear
    </p>

    <h1
      ref={title}
      className="text-6xl md:text-8xl font-black leading-none"
    >
      MOVE
      <br />
      BEYOND
      <br />
      LIMITS.
    </h1>

    <div ref={details}>

      <p className="text-gray-400 mt-8 max-w-md leading-7">
        Experience the next generation of footwear.
        Designed for comfort, engineered for performance.
      </p>

      <h2 className="text-2xl font-bold mt-8">
        NOVA X-01
      </h2>

      <p className="text-purple-400 mt-2">
        $149.00
      </p>

      <ColorPicker
        color={color}
        setColor={setColor}
      />

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => addToCart(product)}
        className="mt-8 bg-white text-black px-9 py-4 rounded-full font-semibold"
      >
        Add to cart →
      </motion.button>

    </div>

  </div>

  <div className="relative h-[450px] md:h-[650px]">

    <Canvas
      camera={{ position: [0, 0, 5], fov: 45 }}
      dpr={[1, 1.5]}
    >

      <ambientLight intensity={0.7} />

      <directionalLight
        position={[5, 5, 5]}
        intensity={2}
      />

      <Suspense fallback={<Loader />}>

        <Environment preset="studio" />

        <Sneaker color={color} />

        <ContactShadows
          position={[0, -1.5, 0]}
          opacity={0.5}
          scale={8}
          blur={2}
        />

      </Suspense>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={1}
      />

    </Canvas>

  </div>

</section>

)
}

// -----------------------------
// PRODUCT COLLECTION
// -----------------------------

function Collection() {
const addToCart = useCartStore(state => state.addToCart)

return (
<section id="collection" className="px-6 md:px-16 py-24">

  <div className="flex justify-between items-end mb-12">
    <div>
      <p className="text-purple-400 text-xs tracking-[4px]">
        OUR PRODUCTS
      </p>

      <h2 className="text-4xl md:text-5xl font-bold mt-4">
        The collection.
      </h2>
    </div>

    <span className="hidden md:block text-gray-500">
      03 Products
    </span>
  </div>

  <div className="grid md:grid-cols-3 gap-6">

    {products.map((product, index) => (
      <motion.div
        key={product.id}
        whileHover={{ y: -8 }}
        className="bg-[#121212] border border-white/10 rounded-2xl p-6"
      >

        <div className="h-48 flex items-center justify-center bg-[#1b1b1b] rounded-xl mb-6">

          <span className="text-6xl font-black text-white/10">
            0{index + 1}
          </span>

        </div>

        <p className="text-xs text-purple-400 tracking-widest">
          {product.category}
        </p>

        <h3 className="text-2xl font-bold mt-2">
          {product.name}
        </h3>

        <p className="text-gray-400 text-sm mt-3">
          {product.description}
        </p>

        <div className="flex justify-between items-center mt-7">

          <span className="text-xl font-bold">
            ${product.price}
          </span>

          <button
            onClick={() => addToCart({
              ...product,
              color: '#8b5cf6'
            })}
            className="bg-white text-black px-5 py-3 rounded-full text-sm font-semibold"
          >
            Add +
          </button>

        </div>

      </motion.div>
    ))}

  </div>

</section>

)
}

// -----------------------------
// CART DRAWER
// -----------------------------

function CartDrawer() {
const cart = useCartStore(state => state.cart)
const isOpen = useCartStore(state => state.isOpen)
const closeCart = useCartStore(state => state.closeCart)
const removeFromCart = useCartStore(state => state.removeFromCart)
const updateQuantity = useCartStore(state => state.updateQuantity)

const total = cart.reduce(
(sum, item) => sum + item.price * item.quantity,
0
)

return (
<AnimatePresence>

  {isOpen && (
    <>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        exit={{ opacity: 0 }}
        onClick={closeCart}
        className="fixed inset-0 bg-black z-40"
      />

      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28 }}
        className="fixed right-0 top-0 h-full w-full max-w-md bg-[#151515] z-50 p-7 overflow-y-auto"
      >

        <div className="flex justify-between items-center mb-10">

          <h2 className="text-2xl font-bold">
            Your Cart
          </h2>

          <button
            onClick={closeCart}
            className="text-2xl"
          >
            ×
          </button>

        </div>

        {cart.length === 0 ? (

          <p className="text-gray-400">
            Your cart is empty.
          </p>

        ) : (

          cart.map(item => (

            <div
              key={`${item.id}-${item.color}`}
              className="border-b border-white/10 py-6"
            >

              <div className="flex justify-between">

                <div>
                  <h3 className="font-semibold">
                    {item.name}
                  </h3>

                  <p className="text-gray-400 mt-1">
                    ${item.price} × {item.quantity}
                  </p>

                  <div
                    className="w-4 h-4 rounded-full mt-3 border border-white/30"
                    style={{ backgroundColor: item.color }}
                  />

                </div>

                <button
                  onClick={() => removeFromCart(item.id, item.color)}
                  className="text-red-400 text-sm"
                >
                  Remove
                </button>

              </div>

              <div className="flex gap-5 items-center mt-5">

                <button
                  onClick={() => updateQuantity(
                    item.id,
                    item.color,
                    item.quantity - 1
                  )}
                  className="bg-white/10 w-8 h-8 rounded-full"
                >
                  −
                </button>

                <span>{item.quantity}</span>

                <button
                  onClick={() => updateQuantity(
                    item.id,
                    item.color,
                    item.quantity + 1
                  )}
                  className="bg-white/10 w-8 h-8 rounded-full"
                >
                  +
                </button>

              </div>

            </div>

          ))

        )}

        <div className="mt-10">

          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <button
            disabled={cart.length === 0}
            className="w-full bg-white text-black py-4 rounded-full mt-8 font-semibold disabled:opacity-40"
          >
            Checkout
          </button>

          <p className="text-xs text-gray-500 mt-4 text-center">
            Checkout is not connected yet.
          </p>

        </div>

      </motion.aside>

    </>
  )}

</AnimatePresence>

)
}

// -----------------------------
// ABOUT SECTION
// -----------------------------

function About() {
return (
<section
id="about"
className="px-6 md:px-16 py-24 border-t border-white/10"
>

  <p className="text-purple-400 tracking-[4px] text-xs">
    OUR PHILOSOPHY
  </p>

  <h2 className="text-4xl md:text-6xl font-bold mt-6 max-w-3xl leading-tight">
    We believe footwear should be an experience, not just a product.
  </h2>

  <p className="text-gray-400 mt-8 max-w-xl leading-8">
    NOVA combines futuristic design, comfort and performance
    to create products that move beyond ordinary expectations.
  </p>

</section>

)
}

// -----------------------------
// MAIN APPLICATION
// -----------------------------

export default function App() {
return (
<main className="min-h-screen bg-[#080808] text-white overflow-hidden">

  <Navbar />

  <Hero />

  <Collection />

  <About />

  <footer className="px-6 md:px-16 py-10 border-t border-white/10 flex flex-col md:flex-row justify-between gap-4 text-gray-500 text-sm">

    <span className="font-black tracking-widest text-white">
      NOVA.
    </span>

    <span>
      © 2026 NOVA STORE. All rights reserved.
    </span>

    <span>
      Designed beyond ordinary.
    </span>

  </footer>

  <CartDrawer />

</main>

)
}