import { parseMap } from './state.js';
import { generateStateSpace } from './graph.js';
import { initGraph } from './graphInit.js';

// Entry point: reads input, builds state graph, updates status, and renders
function startAnalysis() {
  const btn = document.querySelector('button');
  const status = document.getElementById('status');

  // Indicate processing to the user and avoid duplicate clicks
  btn.disabled = true;
  status.innerText = 'Processing...';
  status.style.color = '#eb4';

  setTimeout(() => {
    try {
      // Parse the ASCII map input and validate presence of player/boxes
      const text = document.getElementById('mapInput').value;
      const { player, boxes } = parseMap(text);

      if (!player) throw 'No Player (P) found in map.';
      if (boxes.length === 0) throw 'No Boxes (B) found in map.';

      // Build the BFS graph of reachable states
      const graphData = generateStateSpace({ player, boxes });

      // Update status with result size and initialize 3D graph view
      status.innerText = `Success: ${graphData.nodes.length} Unique States Found.`;
      status.style.color = '#4c4';
      initGraph(graphData);
    } catch (e) {
      // Report errors to user and console (no logic changes)
      status.innerText = 'Error: ' + e;
      status.style.color = 'red';
      console.error(e);
    }
    btn.disabled = false;
  }, 100);
}

// Expose to global for inline onclick attribute in HTML
window.startAnalysis = startAnalysis;

// Auto-run analysis on load if libraries are available
window.addEventListener('load', () => {
  if (typeof THREE === 'undefined') {
    document.getElementById('status').innerText = 'Error: ThreeJS failed to load.';
  } else {
    startAnalysis();
  }
});