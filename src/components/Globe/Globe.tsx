import React, {useRef, useCallback} from 'react';
import {StyleSheet, View, ViewStyle} from 'react-native';
import {WebView} from 'react-native-webview';

interface GlobeProps {
  style?: ViewStyle;
  size?: number;
  autoRotateSpeed?: number;
  primaryColor?: string;
  glowColor?: string;
  dotColor?: string;
  backgroundColor?: string;
}

const Globe: React.FC<GlobeProps> = ({
  style,
  size = 300,
  autoRotateSpeed = 0.002,
  primaryColor = '#00d4ff',
  glowColor = '#00d4ff',
  dotColor = '#ffffff',
  backgroundColor = 'transparent',
}) => {
  const webViewRef = useRef<WebView>(null);

  const getGlobeHTML = useCallback(() => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${backgroundColor};
      touch-action: none;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  </style>
</head>
<body>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script>
    (function() {
      // Scene setup
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 2.5;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      document.body.appendChild(renderer.domElement);

      // Create globe group
      const globeGroup = new THREE.Group();
      scene.add(globeGroup);

      // Globe geometry
      const radius = 1;
      const segments = 64;

      // Create wireframe sphere (like GitHub's globe)
      const wireframeGeometry = new THREE.SphereGeometry(radius, segments, segments);
      const wireframeMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color('${primaryColor}'),
        wireframe: true,
        transparent: true,
        opacity: 0.15,
      });
      const wireframeSphere = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
      globeGroup.add(wireframeSphere);

      // Create dots on sphere surface
      const dotsGroup = new THREE.Group();
      const dotGeometry = new THREE.CircleGeometry(0.008, 8);
      const dotMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color('${dotColor}'),
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
      });

      // Generate random dots on sphere surface
      const numDots = 800;
      for (let i = 0; i < numDots; i++) {
        const phi = Math.acos(-1 + (2 * i) / numDots);
        const theta = Math.sqrt(numDots * Math.PI) * phi;

        // Add some randomization
        if (Math.random() > 0.3) {
          const dot = new THREE.Mesh(dotGeometry, dotMaterial.clone());

          const x = radius * Math.sin(phi) * Math.cos(theta);
          const y = radius * Math.sin(phi) * Math.sin(theta);
          const z = radius * Math.cos(phi);

          dot.position.set(x, y, z);
          dot.lookAt(0, 0, 0);

          // Vary opacity based on position
          dot.material.opacity = 0.4 + Math.random() * 0.6;

          dotsGroup.add(dot);
        }
      }
      globeGroup.add(dotsGroup);

      // Create connection arcs (like GitHub's data flow lines)
      const arcGroup = new THREE.Group();
      const numArcs = 12;

      for (let i = 0; i < numArcs; i++) {
        const startPhi = Math.random() * Math.PI;
        const startTheta = Math.random() * Math.PI * 2;
        const endPhi = Math.random() * Math.PI;
        const endTheta = Math.random() * Math.PI * 2;

        const startPoint = new THREE.Vector3(
          radius * Math.sin(startPhi) * Math.cos(startTheta),
          radius * Math.sin(startPhi) * Math.sin(startTheta),
          radius * Math.cos(startPhi)
        );

        const endPoint = new THREE.Vector3(
          radius * Math.sin(endPhi) * Math.cos(endTheta),
          radius * Math.sin(endPhi) * Math.sin(endTheta),
          radius * Math.cos(endPhi)
        );

        // Create curved arc
        const midPoint = new THREE.Vector3().addVectors(startPoint, endPoint).multiplyScalar(0.5);
        const distance = startPoint.distanceTo(endPoint);
        midPoint.normalize().multiplyScalar(radius + distance * 0.3);

        const curve = new THREE.QuadraticBezierCurve3(startPoint, midPoint, endPoint);
        const arcGeometry = new THREE.TubeGeometry(curve, 32, 0.003, 8, false);
        const arcMaterial = new THREE.MeshBasicMaterial({
          color: new THREE.Color('${primaryColor}'),
          transparent: true,
          opacity: 0.6,
        });

        const arc = new THREE.Mesh(arcGeometry, arcMaterial);
        arcGroup.add(arc);
      }
      globeGroup.add(arcGroup);

      // Create glow effect
      const glowGeometry = new THREE.SphereGeometry(radius * 1.15, 32, 32);
      const glowMaterial = new THREE.ShaderMaterial({
        uniforms: {
          glowColor: { value: new THREE.Color('${glowColor}') },
          viewVector: { value: camera.position }
        },
        vertexShader: \`
          varying vec3 vNormal;
          varying vec3 vPositionNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        \`,
        fragmentShader: \`
          uniform vec3 glowColor;
          varying vec3 vNormal;
          varying vec3 vPositionNormal;
          void main() {
            float intensity = pow(0.6 - dot(vNormal, vPositionNormal), 2.0);
            gl_FragColor = vec4(glowColor, 1.0) * intensity * 0.5;
          }
        \`,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
      });
      const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
      scene.add(glowMesh);

      // Interaction variables
      let isDragging = false;
      let previousMousePosition = { x: 0, y: 0 };
      let autoRotate = true;
      let rotationVelocity = { x: 0, y: 0 };
      const dampingFactor = 0.95;
      const autoRotateSpeed = ${autoRotateSpeed};

      // Touch/Mouse handlers
      function onPointerDown(event) {
        isDragging = true;
        autoRotate = false;
        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;
        previousMousePosition = { x: clientX, y: clientY };
        rotationVelocity = { x: 0, y: 0 };
      }

      function onPointerMove(event) {
        if (!isDragging) return;

        const clientX = event.touches ? event.touches[0].clientX : event.clientX;
        const clientY = event.touches ? event.touches[0].clientY : event.clientY;

        const deltaMove = {
          x: clientX - previousMousePosition.x,
          y: clientY - previousMousePosition.y
        };

        rotationVelocity.x = deltaMove.y * 0.005;
        rotationVelocity.y = -deltaMove.x * 0.005;

        globeGroup.rotation.x += rotationVelocity.x;
        globeGroup.rotation.y += rotationVelocity.y;
        glowMesh.rotation.x = globeGroup.rotation.x;
        glowMesh.rotation.y = globeGroup.rotation.y;

        previousMousePosition = { x: clientX, y: clientY };
      }

      function onPointerUp() {
        isDragging = false;
        // Resume auto-rotate after a delay if velocity is low
        setTimeout(() => {
          if (Math.abs(rotationVelocity.x) < 0.001 && Math.abs(rotationVelocity.y) < 0.001) {
            autoRotate = true;
          }
        }, 2000);
      }

      // Event listeners
      document.addEventListener('mousedown', onPointerDown);
      document.addEventListener('mousemove', onPointerMove);
      document.addEventListener('mouseup', onPointerUp);
      document.addEventListener('touchstart', onPointerDown, { passive: true });
      document.addEventListener('touchmove', onPointerMove, { passive: true });
      document.addEventListener('touchend', onPointerUp);

      // Animation loop
      function animate() {
        requestAnimationFrame(animate);

        if (autoRotate) {
          globeGroup.rotation.y += autoRotateSpeed;
          glowMesh.rotation.y = globeGroup.rotation.y;
        } else if (!isDragging) {
          // Apply momentum
          rotationVelocity.x *= dampingFactor;
          rotationVelocity.y *= dampingFactor;

          globeGroup.rotation.x += rotationVelocity.x;
          globeGroup.rotation.y += rotationVelocity.y;
          glowMesh.rotation.x = globeGroup.rotation.x;
          glowMesh.rotation.y = globeGroup.rotation.y;

          // Resume auto-rotate when momentum is nearly zero
          if (Math.abs(rotationVelocity.x) < 0.0001 && Math.abs(rotationVelocity.y) < 0.0001) {
            autoRotate = true;
          }
        }

        // Update glow shader
        glowMaterial.uniforms.viewVector.value = camera.position;

        renderer.render(scene, camera);
      }

      // Handle resize
      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      animate();
    })();
  </script>
</body>
</html>
    `;
  }, [autoRotateSpeed, primaryColor, glowColor, dotColor, backgroundColor]);

  return (
    <View style={[styles.container, {width: size, height: size}, style]}>
      <WebView
        ref={webViewRef}
        source={{html: getGlobeHTML()}}
        style={styles.webView}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={false}
        startInLoadingState={false}
        scalesPageToFit={true}
        mixedContentMode="always"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: 999,
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});

export default Globe;
