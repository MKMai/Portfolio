/**
 * Minimalist Black & White Spinning Globe + Floating Hexagonal Node Constellation
 * Manuel Kreitmair — Applied Geoinformatics E-Portfolio
 */

(function () {
  'use strict';

  const canvas = document.getElementById('constellation-canvas');
  const nodeLayer = document.getElementById('node-layer');
  const coordReadout = document.getElementById('coord-readout');
  if (!canvas || !nodeLayer) return;

  const ctx = canvas.getContext('2d');

  // Natural Earth 1:110m Land polygons loaded from js/world-data.js
  const CONTINENTS = Array.isArray(window.WORLD_LAND) ? window.WORLD_LAND : [];

  // Ensure every continent ring is wound clockwise when viewed from outside the sphere
  // (interior to the right of each directed edge) so horizon-arc clipping is exact.
  function normalizeWinding(ring) {
    if (ring.length < 4) return ring;
    // Antarctica wraps around the South Pole and is already wound clockwise (eastward)
    let minLat = 90;
    for (let i = 0; i < ring.length; i++) {
      if (ring[i][1] < minLat) minLat = ring[i][1];
    }
    if (minLat < -82) return ring;

    let area = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    }
    return area > 0 ? ring.slice().reverse() : ring;
  }

  const NORMALIZED_CONTINENTS = CONTINENTS.map(normalizeWinding);

  // 6 Hexagonal Nodes matching Portfolio_Sketch.jpeg (clockwise from top)
  const NODES = [
    {
      id: 'master-thesis',
      label: 'Master Thesis',
      href: './master-thesis.html',
      angleDeg: -90,
      pos: 'top',
      phaseX: 0.4,
      phaseY: 1.7,
      freqX: 0.55,
      freqY: 0.43,
      preview: {
        kicker: '01 / Research',
        desc: 'M.Sc. Applied Geoinformatics thesis — abstract, spatial modeling methodology, and key findings.',
        tags: ['M.Sc.', 'QGIS', 'Python', 'GAMA']
      }
    },
    {
      id: 'drawings',
      label: 'Drawings',
      href: './drawings.html',
      angleDeg: -30,
      pos: 'top-right',
      phaseX: 2.1,
      phaseY: 0.6,
      freqX: 0.48,
      freqY: 0.61,
      preview: {
        kicker: '02 / Visual Work',
        desc: 'Monochrome sketches, ink illustrations, and topographic visual studies.',
        thumb: './Portfolio_Sketch.jpeg',
        tags: ['Sketches', 'Ink', 'Archive']
      }
    },
    {
      id: 'work',
      label: 'Work History',
      href: './work.html',
      angleDeg: 30,
      pos: 'bottom-right',
      phaseX: 3.9,
      phaseY: 2.8,
      freqX: 0.52,
      freqY: 0.46,
      preview: {
        kicker: '03 / Experience',
        desc: 'Professional timeline covering GIS assistance, internships, and applied geospatial projects.',
        tags: ['GIS', 'Timeline', 'Applied Work']
      }
    },
    {
      id: 'bachelor-thesis',
      label: 'Bachelor Thesis',
      href: './bachelor-thesis.html',
      angleDeg: 90,
      pos: 'bottom',
      phaseX: 5.1,
      phaseY: 4.0,
      freqX: 0.44,
      freqY: 0.57,
      preview: {
        kicker: '04 / Research',
        desc: 'Undergraduate thesis overview, spatial analysis methods, and cartographic outcomes.',
        tags: ['B.Sc.', 'GIS', 'Spatial Analysis']
      }
    },
    {
      id: 'info',
      label: 'Personal Info',
      href: './info.html',
      angleDeg: 150,
      pos: 'bottom-left',
      phaseX: 1.3,
      phaseY: 5.2,
      freqX: 0.59,
      freqY: 0.41,
      preview: {
        kicker: '05 / Profile',
        desc: 'About Manuel Kreitmair, technical toolkit in Applied Geoinformatics, and contact links.',
        tags: ['Bio', 'Skills', 'Contact']
      }
    },
    {
      id: 'uni-projects',
      label: 'Projects',
      href: './uni-projects.html',
      angleDeg: -150,
      pos: 'top-left',
      phaseX: 4.5,
      phaseY: 1.1,
      freqX: 0.47,
      freqY: 0.53,
      preview: {
        kicker: '06 / Coursework',
        desc: 'Selected university projects in agent-based simulation, remote sensing, and web mapping.',
        tags: ['Simulation', 'Sentinel-2', 'PostGIS']
      }
    }
  ];

  // Create shared rounded B&W hover preview popup
  const previewCard = document.createElement('aside');
  previewCard.className = 'node-preview';
  previewCard.setAttribute('aria-hidden', 'true');
  nodeLayer.parentElement.appendChild(previewCard);

  function positionPreviewCard(index) {
    const pos = frozenPositions[index];
    if (!pos) return;
    const node = NODES[index];
    const pad = 16;
    const gap = 28;
    const cardW = previewCard.offsetWidth || 270;
    const cardH = previewCard.offsetHeight || 150;

    let left = pos.x + gap;
    let top = pos.y - cardH / 2;

    if (node.pos === 'top-left' || node.pos === 'bottom-left') {
      left = pos.x - cardW - gap;
    } else if (node.pos === 'top-right' || node.pos === 'bottom-right') {
      left = pos.x + gap;
    } else if (node.pos === 'top') {
      left = pos.x + gap + 8;
      top = pos.y - 12;
    } else if (node.pos === 'bottom') {
      left = pos.x + gap + 8;
      top = pos.y - cardH + 16;
    }

    // Flip horizontally if overflowing right or left edge
    if (left + cardW > width - pad) {
      left = pos.x - cardW - gap;
    }
    if (left < pad) {
      left = Math.min(width - cardW - pad, pos.x + gap);
    }

    // Clamp cleanly inside viewport bounds
    left = Math.max(pad, Math.min(width - cardW - pad, left));
    top = Math.max(pad, Math.min(height - cardH - pad, top));

    previewCard.style.left = Math.round(left) + 'px';
    previewCard.style.top = Math.round(top) + 'px';
  }

  function showPreview(index) {
    const node = NODES[index];
    const p = node.preview;
    const thumbHtml = p.thumb
      ? '<img class="node-preview-thumb" src="' + p.thumb + '" alt="" />'
      : '';
    const tagsHtml = (p.tags || [])
      .map((t) => '<span class="node-preview-tag">' + t + '</span>')
      .join('');

    previewCard.innerHTML =
      '<div class="node-preview-header">' +
        '<span class="node-preview-kicker">' + p.kicker + '</span>' +
        '<span class="node-preview-arrow">&#8599;</span>' +
      '</div>' +
      '<div class="node-preview-title">' + node.label + '</div>' +
      thumbHtml +
      '<p class="node-preview-desc">' + p.desc + '</p>' +
      '<div class="node-preview-tags">' + tagsHtml + '</div>';

    positionPreviewCard(index);
    previewCard.classList.add('is-visible');
    previewCard.setAttribute('aria-hidden', 'false');
  }

  function hidePreview() {
    previewCard.classList.remove('is-visible');
    previewCard.setAttribute('aria-hidden', 'true');
  }

  // Build accessible DOM links for each node
  const nodeElements = NODES.map((node, index) => {
    const a = document.createElement('a');
    a.className = 'node-link';
    a.href = node.href;
    a.dataset.pos = node.pos;
    a.setAttribute('aria-label', node.label);
    a.innerHTML =
      '<span class="node-ring"><span class="node-dot"></span></span>' +
      '<span class="node-label">' + node.label + '</span>';

    a.addEventListener('mouseenter', () => {
      hoveredNodeIndex = index;
      showPreview(index);
    });
    a.addEventListener('mouseleave', () => {
      if (hoveredNodeIndex === index) {
        hoveredNodeIndex = -1;
        hidePreview();
      }
    });
    a.addEventListener('focus', () => {
      hoveredNodeIndex = index;
      showPreview(index);
    });
    a.addEventListener('blur', () => {
      if (hoveredNodeIndex === index) {
        hoveredNodeIndex = -1;
        hidePreview();
      }
    });

    nodeLayer.appendChild(a);
    return a;
  });

  // State
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let centerX = 0;
  let centerY = 0;
  let globeRadius = 150;
  let orbitRadiusX = 240;
  let orbitRadiusY = 240;

  // Globe orientation (radians) — starts centered roughly on Europe (~13°E, 25°N)
  let rotLon = (13 * Math.PI) / 180;
  let rotLat = (20 * Math.PI) / 180;
  const autoSpinSpeed = 0.11; // radians per second (slow, calm rotation)

  // Interaction state
  let hoveredNodeIndex = -1;
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;

  // Reduced motion preference
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    centerX = width / 2;
    centerY = height / 2;

    const minDim = Math.min(width, height);
    const isNarrow = width < 720;

    // Proportions faithful to the sketch: large central globe, hexagonal ring framing it
    globeRadius = Math.max(85, Math.min(minDim * (isNarrow ? 0.25 : 0.275), 210));
    orbitRadiusY = globeRadius * (isNarrow ? 1.52 : 1.54);
    orbitRadiusX = Math.min(orbitRadiusY * 1.08, width * 0.39);
    frozenPositions.fill(null);
  }

  // Orthographic projection from (lonDeg, latDeg) -> { x, y, z }
  function project(lonDeg, latDeg) {
    const lon = (lonDeg * Math.PI) / 180;
    const lat = (latDeg * Math.PI) / 180;
    const dLon = lon - rotLon;

    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const cosTilt = Math.cos(rotLat);
    const sinTilt = Math.sin(rotLat);
    const cosDLon = Math.cos(dLon);
    const sinDLon = Math.sin(dLon);

    const x = cosLat * sinDLon;
    const y = -(cosTilt * sinLat - sinTilt * cosLat * cosDLon);
    const z = sinTilt * sinLat + cosTilt * cosLat * cosDLon;

    return {
      x: centerX + x * globeRadius,
      y: centerY + y * globeRadius,
      z
    };
  }

  function drawGlobe() {
    ctx.save();

    // Clip everything inside the globe sphere
    ctx.beginPath();
    ctx.arc(centerX, centerY, globeRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.clip();

    // 1. Subtle Graticule (parallels & meridians)
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.11)';

    // Parallels every 30°
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 4) {
        const p = project(lon, lat);
        if (p.z >= 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Meridians every 30°
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 4) {
        const p = project(lon, lat);
        if (p.z >= 0) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Helper: normalize angle to [0, 2*PI)
    const TWO_PI = Math.PI * 2;
    function normAngle(a) {
      return ((a % TWO_PI) + TWO_PI) % TWO_PI;
    }

    // Helper: compute exact z = 0 horizon intersection projected onto the globe rim
    function horizonPoint(a, b) {
      const t = a.z / (a.z - b.z);
      const ix = a.x + (b.x - a.x) * t;
      const iy = a.y + (b.y - a.y) * t;
      const dx = ix - centerX;
      const dy = iy - centerY;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: centerX + (dx / len) * globeRadius,
        y: centerY + (dy / len) * globeRadius,
        angle: normAngle(Math.atan2(dy, dx))
      };
    }

    // 2. Continents (exact front-hemisphere clipping + clockwise horizon-arc closure)
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(10, 10, 10, 0.085)';
    ctx.lineWidth = 1.05;
    ctx.strokeStyle = '#0a0a0a';

    for (let c = 0; c < NORMALIZED_CONTINENTS.length; c++) {
      const ring = NORMALIZED_CONTINENTS[c];
      const m = ring.length - 1; // ring[0] === ring[m]
      if (m < 3) continue;

      const pts = new Array(m);
      let visibleCount = 0;
      let firstHidden = -1;

      for (let i = 0; i < m; i++) {
        const p = project(ring[i][0], ring[i][1]);
        pts[i] = p;
        if (p.z >= 0) {
          visibleCount++;
        } else if (firstHidden === -1) {
          firstHidden = i;
        }
      }

      if (visibleCount === 0) continue;

      // Case A: Entire landmass is on the front hemisphere
      if (visibleCount === m) {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < m; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        continue;
      }

      // Case B: Landmass crosses the horizon (z = 0).
      // Walk starting from a hidden vertex so every visible arc has an exact entry and exit.
      const segments = [];
      let currentSeg = null;

      for (let step = 0; step < m; step++) {
        const i = (firstHidden + step) % m;
        const next = (i + 1) % m;
        const a = pts[i];
        const b = pts[next];

        if (a.z < 0 && b.z >= 0) {
          const entry = horizonPoint(a, b);
          currentSeg = {
            entryAngle: entry.angle,
            exitAngle: 0,
            points: [{ x: entry.x, y: entry.y }, { x: b.x, y: b.y }]
          };
        } else if (a.z >= 0 && b.z >= 0) {
          if (currentSeg) {
            currentSeg.points.push({ x: b.x, y: b.y });
          }
        } else if (a.z >= 0 && b.z < 0) {
          if (currentSeg) {
            const exit = horizonPoint(a, b);
            currentSeg.points.push({ x: exit.x, y: exit.y });
            currentSeg.exitAngle = exit.angle;
            segments.push(currentSeg);
            currentSeg = null;
          }
        }
      }

      if (segments.length === 0) continue;

      // 2a. Fill: stitch visible arcs clockwise along the horizon circle
      segments.sort((s1, s2) => s1.entryAngle - s2.entryAngle);
      const visited = new Array(segments.length).fill(false);

      for (let s = 0; s < segments.length; s++) {
        if (visited[s]) continue;

        ctx.beginPath();
        let idx = s;
        let started = false;
        let guard = 0;

        while (!visited[idx] && guard <= segments.length) {
          visited[idx] = true;
          guard++;
          const seg = segments[idx];

          for (let k = 0; k < seg.points.length; k++) {
            const pt = seg.points[k];
            if (!started) {
              ctx.moveTo(pt.x, pt.y);
              started = true;
            } else {
              ctx.lineTo(pt.x, pt.y);
            }
          }

          // Find next segment clockwise from seg.exitAngle
          let nextIdx = 0;
          for (let j = 0; j < segments.length; j++) {
            if (segments[j].entryAngle > seg.exitAngle) {
              nextIdx = j;
              break;
            }
          }

          ctx.arc(centerX, centerY, globeRadius, seg.exitAngle, segments[nextIdx].entryAngle, false);
          idx = nextIdx;
        }

        ctx.closePath();
        ctx.fill();
      }

      // 2b. Stroke: draw only the front-hemisphere coastlines
      ctx.beginPath();
      for (let s = 0; s < segments.length; s++) {
        const segPts = segments[s].points;
        ctx.moveTo(segPts[0].x, segPts[0].y);
        for (let k = 1; k < segPts.length; k++) {
          ctx.lineTo(segPts[k].x, segPts[k].y);
        }
      }
      ctx.stroke();
    }

    ctx.restore();

    // 3. Crisp outer circumference of the globe
    ctx.beginPath();
    ctx.arc(centerX, centerY, globeRadius, 0, Math.PI * 2);
    ctx.lineWidth = 1.75;
    ctx.strokeStyle = '#0a0a0a';
    ctx.stroke();
  }

  // Per-node animation clocks and frozen positions so hovered nodes pause smoothly in place
  const nodeClocks = NODES.map(() => 0);
  const frozenPositions = NODES.map(() => null);

  function computeNodePositions(dt) {
    const floatAmp = prefersReducedMotion ? 0 : Math.max(7, globeRadius * 0.068);

    return NODES.map((node, i) => {
      if (hoveredNodeIndex === i && frozenPositions[i]) {
        return frozenPositions[i];
      }

      if (!prefersReducedMotion) {
        nodeClocks[i] += dt;
      }
      const t = nodeClocks[i];

      const rad = (node.angleDeg * Math.PI) / 180;
      const baseX = centerX + Math.cos(rad) * orbitRadiusX;
      const baseY = centerY + Math.sin(rad) * orbitRadiusY;

      // Gentle multi-harmonic organic drift in space
      const driftX =
        Math.sin(t * node.freqX + node.phaseX) * floatAmp +
        Math.cos(t * (node.freqY * 0.6) + node.phaseY) * (floatAmp * 0.35);
      const driftY =
        Math.cos(t * node.freqY + node.phaseY) * floatAmp +
        Math.sin(t * (node.freqX * 0.5) + node.phaseX) * (floatAmp * 0.35);

      let x = baseX + driftX;
      let y = baseY + driftY;

      // Subtle parallax nudge toward cursor
      if (pointerActive && !prefersReducedMotion) {
        const dx = pointerX - x;
        const dy = pointerY - y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160 && dist > 1) {
          const pull = (1 - dist / 160) * 6;
          x += (dx / dist) * pull;
          y += (dy / dist) * pull;
        }
      }

      const pos = { x, y };
      frozenPositions[i] = pos;
      return pos;
    });
  }

  function drawConnections(positions) {
    const n = positions.length;

    // 1. Dotted lines connecting all non-adjacent node pairs (complete graph chords)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 6]);
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue; // adjacent wrap-around pair (solid)
        const p1 = positions[i];
        const p2 = positions[j];
        const isHighlighted = hoveredNodeIndex === i || hoveredNodeIndex === j;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = isHighlighted ? 1.3 : 0.95;
        ctx.strokeStyle = isHighlighted ? 'rgba(10, 10, 10, 0.55)' : 'rgba(10, 10, 10, 0.22)';
        ctx.stroke();
      }
    }
    ctx.restore();

    // 2. Direct radial lines from each node to the globe edge
    for (let i = 0; i < n; i++) {
      const p = positions[i];
      const dx = p.x - centerX;
      const dy = p.y - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      const rimX = centerX + ux * globeRadius;
      const rimY = centerY + uy * globeRadius;

      const isActive = hoveredNodeIndex === i;

      ctx.beginPath();
      ctx.moveTo(rimX, rimY);
      ctx.lineTo(p.x, p.y);
      ctx.lineWidth = isActive ? 1.5 : 1.1;
      ctx.strokeStyle = isActive ? 'rgba(10, 10, 10, 0.85)' : 'rgba(10, 10, 10, 0.45)';
      ctx.stroke();
    }

    // 3. Outer hexagonal ring edges connecting adjacent nodes
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const p1 = positions[i];
      const p2 = positions[next];
      const isHighlighted = hoveredNodeIndex === i || hoveredNodeIndex === next;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineWidth = isHighlighted ? 1.8 : 1.25;
      ctx.strokeStyle = isHighlighted ? '#0a0a0a' : 'rgba(10, 10, 10, 0.72)';
      ctx.stroke();
    }
  }

  function updateCoordReadout() {
    if (!coordReadout) return;
    // Normalize longitude to [-180, 180]
    let lonDeg = ((rotLon * 180) / Math.PI) % 360;
    if (lonDeg > 180) lonDeg -= 360;
    if (lonDeg < -180) lonDeg += 360;

    const latDeg = (rotLat * 180) / Math.PI;
    const ns = latDeg >= 0 ? 'N' : 'S';
    const ew = lonDeg >= 0 ? 'E' : 'W';
    coordReadout.textContent =
      Math.abs(latDeg).toFixed(1) + '° ' + ns + '  ·  ' +
      Math.abs(lonDeg).toFixed(1) + '° ' + ew;
  }

  function isOverGlobe(x, y) {
    return Math.hypot(x - centerX, y - centerY) <= globeRadius;
  }

  // Pointer drag-to-spin only when pointer is on top of the globe
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (!isOverGlobe(x, y)) return;

    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
    pointerActive = true;

    canvas.classList.toggle('is-over-globe', isOverGlobe(pointerX, pointerY));

    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    rotLon -= dx * 0.006;
    rotLat = Math.max(-1.1, Math.min(1.1, rotLat + dy * 0.006));
  });

  canvas.addEventListener('pointerup', (e) => {
    isDragging = false;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    pointerActive = false;
    canvas.classList.remove('is-over-globe');
  });

  // Main animation loop
  let lastTime = performance.now();
  const startTime = lastTime;

  function animate(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!isDragging && !prefersReducedMotion) {
      rotLon += autoSpinSpeed * dt;
    }

    ctx.clearRect(0, 0, width, height);

    const positions = computeNodePositions(dt);

    // Draw lines first, then globe on top so globe rim is crisp
    drawConnections(positions);
    drawGlobe();

    // Sync DOM node links to floating positions
    for (let i = 0; i < positions.length; i++) {
      nodeElements[i].style.left = positions[i].x + 'px';
      nodeElements[i].style.top = positions[i].y + 'px';
    }

    updateCoordReadout();
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(animate);
})();
