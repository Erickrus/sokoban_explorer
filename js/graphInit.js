import { drawBoard } from './render.js';

let GraphInstance = null;

export function initGraph(data) {
  const elem = document.getElementById('3d-graph');
  elem.innerHTML = '';

  // Ensure element has full size (CSS already sets it, but we also pass to graph)
  const updateSize = () => {
    const top = document.getElementById('top-section');
    const graphSection = document.getElementById('graph-section');
    const topH = top ? top.offsetHeight : 0;
    const targetHeight = Math.max(0, window.innerHeight - topH);
    if (graphSection) graphSection.style.height = `${targetHeight}px`;
    elem.style.height = `${targetHeight}px`;
    elem.style.width = '100%';
    // Measure after applying style
    const { width, height } = elem.getBoundingClientRect();
    if (GraphInstance && typeof GraphInstance.width === 'function' && typeof GraphInstance.height === 'function') {
      GraphInstance.width(width);
      GraphInstance.height(height);
    }
  };

  // Collapse reversible pairs into a single link marked as dual
  const edgeSet = new Set(data.edges.map(e => `${e.source}->${e.target}`));
  const finalLinks = [];
  const processedPairs = new Set();

  data.edges.forEach(e => {
    const forward = `${e.source}->${e.target}`;
    const reverse = `${e.target}->${e.source}`;
    const pairId = [e.source, e.target].sort().join('::');

    if (edgeSet.has(reverse)) {
      if (!processedPairs.has(pairId)) {
        finalLinks.push({ source: e.source, target: e.target, isDual: true });
        processedPairs.add(pairId);
      }
    } else {
      finalLinks.push({ source: e.source, target: e.target, isDual: false });
    }
  });

  if (typeof ForceGraph3D === 'undefined') {
    alert('Error: Library not loaded. Please check internet connection.');
    return;
  }

  // ForceGraph3D setup + node click -> update board preview
  GraphInstance = ForceGraph3D()(elem)
    .graphData({ nodes: data.nodes, links: finalLinks })
    .nodeLabel('id')
    .nodeColor(n => {
      if (n.type === 'start') return 'lime';
      if (n.type === 'win') return 'gold';
      return '#555';
    })
    .nodeRelSize(6)
    .nodeOpacity(0.9)
    .onNodeClick(node => {
      // Only draw the board, do not move the camera
      drawBoard(node.id);
    })
    .linkThreeObject(link => {
      // Use white lines for dual (reversible) links; gradient for one-way
      if (link.isDual) {
        const material = new THREE.LineBasicMaterial({ color: 0xffffff });
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
        return new THREE.Line(geometry, material);
      } else {
        const material = new THREE.LineBasicMaterial({ vertexColors: true });
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
        const colors = new Float32Array([
          0.1, 0.1, 0.1,
          1.0, 1.0, 1.0
        ]);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return new THREE.Line(geometry, material);
      }
    })
    .linkPositionUpdate((line, { start, end }) => {
      // Keep the three.js geometry positions updated with graph layout
      const pos = line.geometry.attributes.position;
      pos.setXYZ(0, start.x, start.y, start.z);
      pos.setXYZ(1, end.x, end.y, end.z);
      pos.needsUpdate = true;
      return true;
    });

  // Set initial canvas size immediately after creation
  {
    const { width, height } = elem.getBoundingClientRect();
    if (typeof GraphInstance.width === 'function') GraphInstance.width(width);
    if (typeof GraphInstance.height === 'function') GraphInstance.height(height);
  }

  // Apply initial size and resize handler
  updateSize();
  window.addEventListener('resize', updateSize, { passive: true });

  // Observe container box changes to keep renderer in sync
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => updateSize());
    ro.observe(elem);
  }

  // Helper: fit camera to show entire graph
  function fitToGraph() {
    try {
      // Prefer built-in zoomToFit if available
      if (GraphInstance && typeof GraphInstance.zoomToFit === 'function') {
        GraphInstance.zoomToFit(800, 80);
        return;
      }
      const nodes = GraphInstance?.graphData()?.nodes || [];
      if (!nodes.length) return;
      // Wait until positions are computed by the engine
      if (!nodes.every(n => typeof n.x === 'number' && typeof n.y === 'number' && typeof n.z === 'number')) {
        setTimeout(fitToGraph, 100);
        return;
      }
      const minX = Math.min(...nodes.map(n => n.x));
      const maxX = Math.max(...nodes.map(n => n.x));
      const minY = Math.min(...nodes.map(n => n.y));
      const maxY = Math.max(...nodes.map(n => n.y));
      const minZ = Math.min(...nodes.map(n => n.z));
      const maxZ = Math.max(...nodes.map(n => n.z));
      const center = { x: (minX + maxX) / 2, y: (minY + maxY) / 2, z: (minZ + maxZ) / 2 };
      const maxSpan = Math.max(maxX - minX, maxY - minY, maxZ - minZ);
      const distance = maxSpan * 1.8 + 200; // heuristic padding
      GraphInstance.cameraPosition({ x: center.x, y: center.y, z: distance }, center, 1000);
    } catch (_) {
      // no-op fallback
    }
  }

  // Fit on engine stop (layout stabilized) and also shortly after init
  if (GraphInstance.onEngineStop) {
    GraphInstance.onEngineStop(() => fitToGraph());
  }
  setTimeout(() => { updateSize(); fitToGraph(); }, 200);

  // Initial board preview uses the start node
  const startNode = data.nodes.find(n => n.type === 'start');
  if (startNode) drawBoard(startNode.id);
}