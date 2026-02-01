import React, { useCallback, useEffect, useRef, useState } from 'react'

import './index.css'

interface ScrollLockProps {
  id: string
  maxCount: number
  duration: number
  children: React.ReactNode
}

interface ScrollLockChildProps {
  counter: number
}

const ScrollLock = ({ id, children, duration, maxCount }: ScrollLockProps): React.ReactElement => {
  const [count, setCount] = useState(0)

  const ref = useRef<HTMLDivElement>(null)

  const calculateCount = useCallback((): number => {
    const refYPosition = -(ref.current?.getBoundingClientRect().top ?? 0)
    const elementHeight = ref.current?.offsetHeight ?? 0
    const navbarHeight = 80
    const screenHeight = window.innerHeight - navbarHeight

    if (refYPosition < 0) {
      return 0
    }

    const relativePosition = refYPosition / (elementHeight - screenHeight)

    if (relativePosition > 1) {
      return maxCount
    }

    const count = relativePosition * maxCount
    return Math.min(Math.max(count, 0), maxCount)
  },
  [
    ref.current?.offsetHeight,
    maxCount
  ])

  // Handle scroll
  useEffect(() => {
    const handleScroll = (): void => {
      const count = calculateCount()
      setCount(count)
    }

    window.addEventListener('scroll', handleScroll)
    return () => { window.removeEventListener('scroll', handleScroll) }
  }, [])

  const handleTouchMove = useCallback((e: TouchEvent) => {
    e.preventDefault()
    const count = calculateCount()
    setCount(count)
  }, [calculateCount])

  // Handle touch events
  useEffect(() => {
    window.addEventListener('touchmove', handleTouchMove)
    return () => {
      window.removeEventListener('touchmove', handleTouchMove)
    }
  }, [handleTouchMove])

  // TODO: Add optional progress bar to show how far the user has scrolled in the section

  const height = `${duration * 10}px` // Set this constant and the page y should be the same for every view port

  return (
    <div className="lock-scroll" ref={ref} style={{ height }}>
      <div className='sticky-element'>
        <div className="counter-view">
          {React.Children.map(children, (child) => {
            if (React.isValidElement<ScrollLockChildProps>(child)) {
              return React.cloneElement(child, { counter: count })
            }
            return child;
          })}
        </div>
      </div>
    </div>
  )
}

export default ScrollLock
