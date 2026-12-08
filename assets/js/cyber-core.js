(() => {
    const figure = document.querySelector('.cyber-core');
    const canvas = figure?.querySelector('canvas');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;

    const width = 440;
    const height = 360;
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    ctx.scale(density, density);

    const turn = Math.PI * 2;
    const points = (fn, steps = 72) => Array.from({ length: steps + 1 }, (_, i) => fn(turn * i / steps));
    const sphere = (longitude, latitude) => [
        Math.cos(latitude) * Math.cos(longitude),
        Math.sin(latitude),
        Math.cos(latitude) * Math.sin(longitude),
    ];
    const mesh = [
        ...[-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].map(lat => points(lon => sphere(lon, lat))),
        ...Array.from({ length: 9 }, (_, i) => points(t => [
            Math.cos(t) * Math.cos(i * Math.PI / 9), Math.sin(t), Math.cos(t) * Math.sin(i * Math.PI / 9),
        ])),
    ];
    const orbits = [-0.54, 0.64, 1.2, -1.05].map((tilt, i) => points(t => [
        1.46 * Math.cos(t),
        Math.sin(t) * Math.sin(tilt) * (1.32 + i * 0.07),
        1.28 * Math.sin(t) * Math.cos(tilt),
    ]));
    const nodes = [
        [0.35, -0.35], [1.1, 0.2], [1.9, -0.72], [2.5, 0.5], [3.0, -0.15],
        [3.6, 0.72], [4.3, -0.55], [4.7, 0], [5.35, 0.56], [5.8, -0.23], [0.9, 0.7],
        [0.25, 0.88], [1.45, -0.38], [2.15, 0.18], [2.85, -0.72],
        [3.42, 0.08], [4.18, 0.66], [5.12, -0.88], [5.9, 0.28],
    ].map(([longitude, latitude]) => sphere(longitude, latitude));
    const links = [[0, 1], [0, 9], [1, 3], [1, 10], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10],
        [1, 11], [11, 18], [0, 12], [12, 13], [13, 3], [13, 15], [2, 14], [14, 15],
        [15, 16], [5, 16], [16, 8], [6, 17], [17, 9], [18, 8]];
    const particles = Array.from({ length: 18 }, (_, i) => {
        const angle = i * 2.39996;
        const radius = 119 + i % 5 * 5;
        return [angle, radius, 0.65 + i % 3 * 0.3];
    });

    function render(phase, pointerX, pointerY) {
        const yaw = phase + 0.3 + pointerX * 0.16;
        const pitch = -0.22 + pointerY * 0.12;
        const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
        const sinX = Math.sin(pitch), cosX = Math.cos(pitch);

        function project([x, y, z]) {
            const horizontal = x * cosY - z * sinY;
            const depth = x * sinY + z * cosY;
            const vertical = y * cosX - depth * sinX;
            const front = y * sinX + depth * cosX;
            const perspective = 109 / (1 - front * 0.15);
            return [width / 2 + horizontal * perspective, height / 2 + vertical * perspective, front];
        }

        function line(path, color, lineWidth) {
            ctx.beginPath();
            path.forEach(([x, y], i) => {
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }

        function dot(x, y, radius, color) {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, turn);
            ctx.fillStyle = color;
            ctx.fill();
        }

        ctx.clearRect(0, 0, width, height);
        ctx.setLineDash([2, 7]);
        [133, 151].forEach(radius => {
            ctx.beginPath();
            ctx.ellipse(width / 2, height / 2, radius, radius * 0.92, 0, 0, turn);
            ctx.lineWidth = 0.75;
            ctx.strokeStyle = '#a84a4a70';
            ctx.stroke();
        });
        ctx.setLineDash([]);
        particles.forEach(([angle, radius, size]) => {
            const a = angle + phase * 0.22;
            dot(width / 2 + Math.cos(a) * radius, height / 2 + Math.sin(a) * radius * 0.9, size, '#a84a4a9c');
        });

        const paths = mesh.map(path => path.map(project));
        const orbitalPaths = orbits.map(path => path.map(project));
        function drawHemisphere(path, front, color, lineWidth) {
            ctx.beginPath();
            for (let i = 1; i < path.length; i++) {
                const a = path[i - 1], b = path[i];
                if (((a[2] + b[2]) / 2 >= 0) !== front) continue;
                ctx.moveTo(a[0], a[1]);
                ctx.lineTo(b[0], b[1]);
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }

        orbitalPaths.forEach(path => drawHemisphere(path, false, '#86383870', 0.85));
        paths.forEach(path => drawHemisphere(path, false, '#8f41415e', 0.55));
        paths.forEach(path => drawHemisphere(path, true, '#b75050be', 0.85));

        const projectedNodes = nodes.map(project);
        links.forEach(([a, b], i) => {
            const from = projectedNodes[a];
            const to = projectedNodes[b];
            const visibleLink = from[2] + to[2] > -0.4;
            line([from, to], visibleLink ? '#ae4e4e95' : '#71373751', 0.65);
            if (visibleLink && i % 3 === 0) {
                const position = (phase * 2.7 + i * 0.173) % 1;
                const x = from[0] + (to[0] - from[0]) * position;
                const y = from[1] + (to[1] - from[1]) * position;
                dot(x, y, 1.55, '#ee7777');
            }
        });
        orbitalPaths.forEach((path, i) => drawHemisphere(path, true, i === 0 ? '#d65b5b' : '#a94b4baf', i === 0 ? 1.25 : 0.85));
        projectedNodes.forEach(([x, y, z], i) => {
            if (z > 0 && i % 3 === 0) {
                const pulse = (Math.sin(phase * 13 + i) + 1) * 0.5;
                dot(x, y, 4 + 1.8 * pulse, '#d6636338');
            }
            dot(x, y, z > 0 ? 2.5 : 1.45, z > 0 ? '#f48181' : '#a95656aa');
        });
        dot(width / 2, height / 2, 3, '#f48181');
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let frame = 0;
    let last = 0;
    let phase = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;

    function tick(now) {
        if (now - last >= 32) {
            phase += last ? Math.min(now - last, 64) * 0.00011 : 0;
            last = now;
            x += (targetX - x) * 0.08;
            y += (targetY - y) * 0.08;
            render(phase, x, y);
        }
        frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
        cancelAnimationFrame(frame);
        last = 0;
        if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
        else if (motion.matches) render(0, 0, 0);
    }

    render(0, 0, 0);
    figure.dataset.ready = '';
    motion.addEventListener('change', syncAnimation);
    document.addEventListener('visibilitychange', syncAnimation);
    figure.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const bounds = figure.getBoundingClientRect();
        targetX = 2 * (event.clientX - bounds.left) / bounds.width - 1;
        targetY = 2 * (event.clientY - bounds.top) / bounds.height - 1;
    });
    figure.addEventListener('pointerleave', () => { targetX = targetY = 0; });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncAnimation();
        }).observe(figure);
    } else {
        syncAnimation();
    }
})();
