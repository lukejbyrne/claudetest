// Cosmic Escape - A Three.js Space Game
// Created with love and fun! 🚀

class CosmicEscape {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.player = null;
        this.asteroids = [];
        this.collectibles = [];
        this.particles = [];

        this.score = 0;
        this.health = 100;
        this.hasShield = false;
        this.shieldTime = 0;

        this.gameState = 'menu'; // menu, playing, gameover
        this.difficulty = 1;
        this.spawnTimer = 0;

        this.keys = {};
        this.mouse = { x: 0, y: 0 };

        this.init();
        this.setupEventListeners();
    }

    init() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000510, 0.002);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 5, 10);

        // Renderer
        const canvas = document.getElementById('game-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000510);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 10);
        this.scene.add(directionalLight);

        // Point lights for atmosphere
        const pointLight1 = new THREE.PointLight(0x00ffff, 1, 50);
        pointLight1.position.set(-20, 10, -20);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff00ff, 1, 50);
        pointLight2.position.set(20, 10, -20);
        this.scene.add(pointLight2);

        // Create starfield
        this.createStarfield();

        // Create player
        this.createPlayer();

        // Start animation loop
        this.animate();
    }

    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.5,
            transparent: true,
            opacity: 0.8
        });

        const starsVertices = [];
        for (let i = 0; i < 10000; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const z = (Math.random() - 0.5) * 2000;
            starsVertices.push(x, y, z);
        }

        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }

    createPlayer() {
        // Create a cool spaceship using geometries
        const shipGroup = new THREE.Group();

        // Main body (fuselage)
        const bodyGeometry = new THREE.ConeGeometry(0.5, 2, 4);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0x00ffff,
            emissive: 0x00aaaa,
            shininess: 100
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.x = Math.PI / 2;
        shipGroup.add(body);

        // Wings
        const wingGeometry = new THREE.BoxGeometry(2, 0.1, 0.5);
        const wingMaterial = new THREE.MeshPhongMaterial({
            color: 0x0088ff,
            emissive: 0x004488
        });
        const wings = new THREE.Mesh(wingGeometry, wingMaterial);
        wings.position.z = 0.3;
        shipGroup.add(wings);

        // Cockpit
        const cockpitGeometry = new THREE.SphereGeometry(0.3, 8, 8);
        const cockpitMaterial = new THREE.MeshPhongMaterial({
            color: 0xffff00,
            emissive: 0xff8800,
            transparent: true,
            opacity: 0.8
        });
        const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
        cockpit.position.z = -0.5;
        shipGroup.add(cockpit);

        // Engine glow
        const engineGeometry = new THREE.CylinderGeometry(0.2, 0.3, 0.5, 8);
        const engineMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.8
        });
        const engine = new THREE.Mesh(engineGeometry, engineMaterial);
        engine.rotation.x = Math.PI / 2;
        engine.position.z = 1.2;
        shipGroup.add(engine);

        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff3300,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.z = 1.3;
        shipGroup.add(glow);

        this.player = {
            mesh: shipGroup,
            velocity: new THREE.Vector3(),
            rotation: new THREE.Vector3(),
            speed: 0.2,
            maxSpeed: 0.5
        };

        this.scene.add(shipGroup);
    }

    createAsteroid(position) {
        // Random asteroid shape
        const size = 0.5 + Math.random() * 1.5;
        const geometry = new THREE.DodecahedronGeometry(size, 0);

        // Deform vertices for irregular shape
        const positionAttribute = geometry.attributes.position;
        for (let i = 0; i < positionAttribute.count; i++) {
            const x = positionAttribute.getX(i);
            const y = positionAttribute.getY(i);
            const z = positionAttribute.getZ(i);

            positionAttribute.setXYZ(
                i,
                x * (0.8 + Math.random() * 0.4),
                y * (0.8 + Math.random() * 0.4),
                z * (0.8 + Math.random() * 0.4)
            );
        }
        geometry.computeVertexNormals();

        const material = new THREE.MeshPhongMaterial({
            color: 0xff0000,
            emissive: 0x440000,
            flatShading: true
        });

        const asteroid = new THREE.Mesh(geometry, material);
        asteroid.position.copy(position);

        const asteroidObj = {
            mesh: asteroid,
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.05,
                (Math.random() - 0.5) * 0.05,
                0.1 + Math.random() * 0.1 * this.difficulty
            ),
            rotation: new THREE.Vector3(
                Math.random() * 0.05,
                Math.random() * 0.05,
                Math.random() * 0.05
            ),
            size: size
        };

        this.asteroids.push(asteroidObj);
        this.scene.add(asteroid);

        return asteroidObj;
    }

    createCollectible(position, type = 'gem') {
        let geometry, material;

        if (type === 'gem') {
            geometry = new THREE.OctahedronGeometry(0.5, 0);
            material = new THREE.MeshPhongMaterial({
                color: 0x00ffff,
                emissive: 0x00aaff,
                shininess: 100,
                transparent: true,
                opacity: 0.9
            });
        } else if (type === 'shield') {
            geometry = new THREE.IcosahedronGeometry(0.5, 0);
            material = new THREE.MeshPhongMaterial({
                color: 0xffff00,
                emissive: 0xffaa00,
                shininess: 100,
                transparent: true,
                opacity: 0.9
            });
        }

        const collectible = new THREE.Mesh(geometry, material);
        collectible.position.copy(position);

        const collectibleObj = {
            mesh: collectible,
            type: type,
            rotation: 0.05,
            bobPhase: Math.random() * Math.PI * 2
        };

        this.collectibles.push(collectibleObj);
        this.scene.add(collectible);

        return collectibleObj;
    }

    createParticleExplosion(position, color = 0xff6600) {
        const particleCount = 20;

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 4, 4);
            const material = new THREE.MeshBasicMaterial({ color: color });
            const particle = new THREE.Mesh(geometry, material);

            particle.position.copy(position);

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                (Math.random() - 0.5) * 0.3,
                (Math.random() - 0.5) * 0.3
            );

            this.particles.push({
                mesh: particle,
                velocity: velocity,
                life: 1.0
            });

            this.scene.add(particle);
        }
    }

    spawnObjects() {
        if (this.gameState !== 'playing') return;

        this.spawnTimer++;

        // Spawn asteroids
        if (this.spawnTimer % Math.max(30 - Math.floor(this.difficulty * 2), 10) === 0) {
            const x = (Math.random() - 0.5) * 30;
            const y = (Math.random() - 0.5) * 20;
            const z = -50;
            this.createAsteroid(new THREE.Vector3(x, y, z));
        }

        // Spawn gems
        if (this.spawnTimer % 80 === 0) {
            const x = (Math.random() - 0.5) * 25;
            const y = (Math.random() - 0.5) * 15;
            const z = -50;
            this.createCollectible(new THREE.Vector3(x, y, z), 'gem');
        }

        // Spawn shields (less frequent)
        if (this.spawnTimer % 200 === 0) {
            const x = (Math.random() - 0.5) * 25;
            const y = (Math.random() - 0.5) * 15;
            const z = -50;
            this.createCollectible(new THREE.Vector3(x, y, z), 'shield');
        }
    }

    updatePlayer() {
        if (!this.player || this.gameState !== 'playing') return;

        // Movement based on keys
        const acceleration = 0.03;
        const drag = 0.95;

        if (this.keys['w'] || this.keys['ArrowUp']) {
            this.player.velocity.y += acceleration;
        }
        if (this.keys['s'] || this.keys['ArrowDown']) {
            this.player.velocity.y -= acceleration;
        }
        if (this.keys['a'] || this.keys['ArrowLeft']) {
            this.player.velocity.x -= acceleration;
        }
        if (this.keys['d'] || this.keys['ArrowRight']) {
            this.player.velocity.x += acceleration;
        }

        // Apply drag
        this.player.velocity.multiplyScalar(drag);

        // Clamp velocity
        this.player.velocity.x = Math.max(-this.player.maxSpeed, Math.min(this.player.maxSpeed, this.player.velocity.x));
        this.player.velocity.y = Math.max(-this.player.maxSpeed, Math.min(this.player.maxSpeed, this.player.velocity.y));

        // Update position
        this.player.mesh.position.add(this.player.velocity);

        // Keep player in bounds
        this.player.mesh.position.x = Math.max(-15, Math.min(15, this.player.mesh.position.x));
        this.player.mesh.position.y = Math.max(-10, Math.min(10, this.player.mesh.position.y));

        // Tilt ship based on movement
        this.player.mesh.rotation.z = -this.player.velocity.x * 2;
        this.player.mesh.rotation.x = this.player.velocity.y * 2;

        // Mouse look (subtle)
        this.player.mesh.rotation.y = this.mouse.x * 0.3;

        // Camera follow
        this.camera.position.x += (this.player.mesh.position.x - this.camera.position.x) * 0.1;
        this.camera.position.y += (this.player.mesh.position.y + 5 - this.camera.position.y) * 0.1;
        this.camera.lookAt(this.player.mesh.position);

        // Shield timer
        if (this.hasShield) {
            this.shieldTime--;
            if (this.shieldTime <= 0) {
                this.hasShield = false;
                document.getElementById('shield-indicator').classList.remove('active');
            }
        }
    }

    updateAsteroids() {
        for (let i = this.asteroids.length - 1; i >= 0; i--) {
            const asteroid = this.asteroids[i];

            // Move asteroid
            asteroid.mesh.position.add(asteroid.velocity);

            // Rotate asteroid
            asteroid.mesh.rotation.x += asteroid.rotation.x;
            asteroid.mesh.rotation.y += asteroid.rotation.y;
            asteroid.mesh.rotation.z += asteroid.rotation.z;

            // Remove if too far
            if (asteroid.mesh.position.z > 20) {
                this.scene.remove(asteroid.mesh);
                this.asteroids.splice(i, 1);
                continue;
            }

            // Check collision with player
            if (this.gameState === 'playing' && this.player) {
                const distance = asteroid.mesh.position.distanceTo(this.player.mesh.position);
                if (distance < asteroid.size + 0.8) {
                    this.createParticleExplosion(asteroid.mesh.position, 0xff0000);
                    this.scene.remove(asteroid.mesh);
                    this.asteroids.splice(i, 1);

                    if (!this.hasShield) {
                        this.health -= 20;
                        this.updateHealthBar();
                        if (this.health <= 0) {
                            this.gameOver();
                        }
                    } else {
                        this.score += 10; // Bonus for blocking with shield
                        this.updateScore();
                    }
                }
            }
        }
    }

    updateCollectibles() {
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const collectible = this.collectibles[i];

            // Move forward
            collectible.mesh.position.z += 0.15;

            // Rotate
            collectible.mesh.rotation.y += collectible.rotation;

            // Bob up and down
            collectible.bobPhase += 0.05;
            collectible.mesh.position.y += Math.sin(collectible.bobPhase) * 0.02;

            // Remove if too far
            if (collectible.mesh.position.z > 20) {
                this.scene.remove(collectible.mesh);
                this.collectibles.splice(i, 1);
                continue;
            }

            // Check collision with player
            if (this.gameState === 'playing' && this.player) {
                const distance = collectible.mesh.position.distanceTo(this.player.mesh.position);
                if (distance < 1.5) {
                    this.createParticleExplosion(collectible.mesh.position, 0x00ffff);
                    this.scene.remove(collectible.mesh);
                    this.collectibles.splice(i, 1);

                    if (collectible.type === 'gem') {
                        this.score += 100;
                        this.updateScore();
                    } else if (collectible.type === 'shield') {
                        this.hasShield = true;
                        this.shieldTime = 300; // 5 seconds at 60fps
                        document.getElementById('shield-indicator').classList.add('active');
                        this.score += 50;
                        this.updateScore();
                    }
                }
            }
        }
    }

    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];

            particle.mesh.position.add(particle.velocity);
            particle.velocity.multiplyScalar(0.95);
            particle.life -= 0.02;

            particle.mesh.material.opacity = particle.life;
            particle.mesh.scale.setScalar(particle.life);

            if (particle.life <= 0) {
                this.scene.remove(particle.mesh);
                this.particles.splice(i, 1);
            }
        }
    }

    updateScore() {
        document.getElementById('score').textContent = `Score: ${this.score}`;

        // Increase difficulty based on score
        this.difficulty = 1 + Math.floor(this.score / 500);
    }

    updateHealthBar() {
        const healthPercent = Math.max(0, this.health);
        document.getElementById('health-fill').style.width = healthPercent + '%';
    }

    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.health = 100;
        this.hasShield = false;
        this.shieldTime = 0;
        this.difficulty = 1;
        this.spawnTimer = 0;

        // Clear objects
        this.asteroids.forEach(a => this.scene.remove(a.mesh));
        this.collectibles.forEach(c => this.scene.remove(c.mesh));
        this.particles.forEach(p => this.scene.remove(p.mesh));
        this.asteroids = [];
        this.collectibles = [];
        this.particles = [];

        // Reset player position
        if (this.player) {
            this.player.mesh.position.set(0, 0, 0);
            this.player.velocity.set(0, 0, 0);
        }

        this.updateScore();
        this.updateHealthBar();

        document.getElementById('instructions').style.display = 'none';
        document.getElementById('game-over').style.display = 'none';
        document.getElementById('shield-indicator').classList.remove('active');
    }

    gameOver() {
        this.gameState = 'gameover';
        document.getElementById('final-score').textContent = `Final Score: ${this.score}`;
        document.getElementById('game-over').style.display = 'block';
    }

    setupEventListeners() {
        // Keyboard
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Mouse
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        // Buttons
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('restart-button').addEventListener('click', () => {
            this.startGame();
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.gameState === 'playing') {
            this.spawnObjects();
            this.updatePlayer();
            this.updateAsteroids();
            this.updateCollectibles();
            this.updateParticles();
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize game when page loads
window.addEventListener('DOMContentLoaded', () => {
    const game = new CosmicEscape();
});
