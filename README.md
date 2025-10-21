# Cosmic Escape - A Three.js Space Game

An exciting 3D space adventure game built with Three.js where you pilot a spacecraft through an asteroid field!

## Features

- **Immersive 3D Graphics**: Beautiful space environment with starfield, dynamic lighting, and particle effects
- **Smooth Controls**: Responsive WASD/Arrow key movement with mouse look
- **Dynamic Gameplay**:
  - Dodge incoming asteroids
  - Collect glowing gems for points
  - Grab shield power-ups for protection
  - Progressive difficulty that increases with your score
- **Visual Effects**:
  - Particle explosions
  - Glowing materials
  - Dynamic camera follow
  - Ship tilt animations
- **Game Mechanics**:
  - Health system
  - Score tracking
  - Shield power-up system
  - Collision detection

## How to Play

1. Open `index.html` in a modern web browser
2. Click "START GAME"
3. Use **WASD** or **Arrow Keys** to move your spaceship
4. Use your **Mouse** to look around
5. Collect blue gems (💎) for +100 points
6. Collect yellow shields (🛡️) for protection and +50 points
7. Avoid red asteroids - they deal 20 damage!
8. Survive as long as possible and rack up the highest score!

## Game Objects

- **Blue Gems**: Worth 100 points each
- **Yellow Shields**: Grants temporary invincibility for 5 seconds
- **Red Asteroids**: Deal 20 damage on collision (or +10 points if you have a shield!)

## Difficulty

The game gets progressively harder as your score increases:
- More asteroids spawn
- Asteroids move faster
- Challenge increases every 500 points

## Technical Details

Built with:
- **Three.js** (r128) - 3D graphics library
- **Vanilla JavaScript** - Game logic and mechanics
- **HTML5 Canvas** - Rendering
- **CSS3** - UI styling with glowing effects

The game features:
- Custom 3D spaceship model made from geometric primitives
- Procedurally generated asteroids with irregular shapes
- Particle system for explosions
- Physics-based movement with acceleration and drag
- Smooth camera following
- Collision detection using distance calculations
- Dynamic lighting with point lights and fog

## Controls Summary

- **W / Arrow Up**: Move up
- **S / Arrow Down**: Move down
- **A / Arrow Left**: Move left
- **D / Arrow Right**: Move right
- **Mouse Movement**: Look around

## Browser Compatibility

Works best in modern browsers with WebGL support:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Made with Three.js

This game demonstrates various Three.js capabilities including:
- Scene management
- Custom geometries
- Materials and lighting
- Animation loops
- Camera controls
- Physics simulation

Have fun playing Cosmic Escape!
