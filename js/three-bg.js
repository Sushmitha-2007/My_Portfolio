/* 
  ==============================================================
  THREE-BG.JS 
  3D Background with Particles & Floating Shapes
  ==============================================================
*/

// Check if Three.js is loaded
if (typeof THREE !== 'undefined') {
    init3DBackground();
} else {
    console.error("Three.js is not loaded.");
}

function init3DBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // Scene Setup
    const scene = new THREE.Scene();
    
    // Add fog to fade out particles in the distance
    scene.fog = new THREE.FogExp2('#050508', 0.001);

    // Camera Setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
    camera.position.z = 300;

    // Renderer Setup
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);

    // ==========================================
    // 1. Create Particles (Stars/Dust)
    // ==========================================
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 1500;
    
    const posArray = new Float32Array(particlesCount * 3);
    const colorsArray = new Float32Array(particlesCount * 3);
    
    // Neon colors
    const colorCyan = new THREE.Color('#00f0ff');
    const colorMagenta = new THREE.Color('#ff00e5');

    for (let i = 0; i < particlesCount * 3; i += 3) {
        // Spread particles in a wide area
        posArray[i] = (Math.random() - 0.5) * 1500;     // x
        posArray[i + 1] = (Math.random() - 0.5) * 1500; // y
        posArray[i + 2] = (Math.random() - 0.5) * 1500; // z
        
        // Randomly assign cyan or magenta
        const mixedColor = Math.random() > 0.5 ? colorCyan : colorMagenta;
        // Add some variation
        mixedColor.r += (Math.random() - 0.5) * 0.2;
        mixedColor.g += (Math.random() - 0.5) * 0.2;
        mixedColor.b += (Math.random() - 0.5) * 0.2;
        
        colorsArray[i] = mixedColor.r;
        colorsArray[i+1] = mixedColor.g;
        colorsArray[i+2] = mixedColor.b;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    // Particle material
    const particlesMaterial = new THREE.PointsMaterial({
        size: 3,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // ==========================================
    // 2. Create Floating Geometry Shapes
    // ==========================================
    const shapes = [];
    
    // Wireframe materials
    const matCyan = new THREE.MeshBasicMaterial({ 
        color: '#00f0ff', 
        wireframe: true, 
        transparent: true, 
        opacity: 0.15 
    });
    const matMagenta = new THREE.MeshBasicMaterial({ 
        color: '#ff00e5', 
        wireframe: true, 
        transparent: true, 
        opacity: 0.15 
    });

    // Shapes parameters
    const shapeDefs = [
        { geo: new THREE.IcosahedronGeometry(40, 0), mat: matCyan, pos: [-150, 80, -100] },
        { geo: new THREE.TorusGeometry(30, 10, 8, 20), mat: matMagenta, pos: [150, -100, -200] },
        { geo: new THREE.OctahedronGeometry(35, 0), mat: matCyan, pos: [180, 120, -150] },
        { geo: new THREE.TetrahedronGeometry(45, 0), mat: matMagenta, pos: [-200, -120, -50] }
    ];

    shapeDefs.forEach(def => {
        const mesh = new THREE.Mesh(def.geo, def.mat);
        mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
        // Random initial rotation
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        shapes.push({
            mesh: mesh,
            rotSpeedX: (Math.random() - 0.5) * 0.01,
            rotSpeedY: (Math.random() - 0.5) * 0.01
        });
        scene.add(mesh);
    });

    // ==========================================
    // Mouse Interaction (Parallax)
    // ==========================================
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // ==========================================
    // Handle Resize
    // ==========================================
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // ==========================================
    // Animation Loop
    // ==========================================
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Target smooth mouse ease
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Rotate particles mesh
        particlesMesh.rotation.y += 0.0005;
        particlesMesh.rotation.x += 0.0002;
        
        // Add slight wave effect to particles
        particlesMesh.position.y = Math.sin(elapsedTime * 0.2) * 10;

        // Animate floating shapes
        shapes.forEach(shape => {
            shape.mesh.rotation.x += shape.rotSpeedX;
            shape.mesh.rotation.y += shape.rotSpeedY;
            
            // Bobbing effect
            shape.mesh.position.y += Math.sin(elapsedTime + shape.mesh.position.x) * 0.1;
        });

        // Camera parallax
        camera.position.x += (mouseX * 0.05 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 0.05 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();

    // ==========================================
    // Theme Change Listener (Dark/Light Mode)
    // ==========================================
    document.addEventListener('themeChanged', () => {
        const isLight = document.body.classList.contains('light-theme');
        if (isLight) {
            scene.fog.color.setHex(0xf4f6fa); // Match light bg
            particlesMaterial.opacity = 0.2; // Less intense in light mode
        } else {
            scene.fog.color.setHex(0x050508); // Match dark bg
            particlesMaterial.opacity = 0.6;
        }
    });
}
