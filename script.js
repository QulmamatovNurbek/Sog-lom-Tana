/* ═══════════════════════════════════════════════════════════════
   SALOMATLIK KALKULYATORI — script.js
   Full BMI / Calorie / Progress tracker logic
   ═══════════════════════════════════════════════════════════════ */

// ─── DOM refs ───
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const boyInput = $('#boyInput');
const boyVal = $('#boyVal');
const vaznInput = $('#vaznInput');
const yoshInput = $('#yoshInput');
const yoshVal = $('#yoshVal');
const calcBtn = $('#calcBtn');
const resultsSection = $('#resultsSection');

// ═══════════════════════════════════════════
// PARTICLE BACKGROUND
// ═══════════════════════════════════════════
(function initParticles() {
    const canvas = $('#particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let w, h;

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * w;
            this.y = Math.random() * h;
            this.r = Math.random() * 2 + 0.5;
            this.dx = (Math.random() - 0.5) * 0.4;
            this.dy = (Math.random() - 0.5) * 0.4;
            this.alpha = Math.random() * 0.35 + 0.08;
            const colors = ['45,212,191', '56,189,248', '167,139,250', '52,211,153'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.dx;
            this.y += this.dy;
            if (this.x < 0 || this.x > w) this.dx *= -1;
            if (this.y < 0 || this.y > h) this.dy *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
            ctx.fill();
        }
    }

    const count = Math.min(120, Math.floor(w * h / 12000));
    for (let i = 0; i < count; i++) particles.push(new Particle());

    function drawLines() {
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 140) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = `rgba(45,212,191,${0.06 * (1 - dist / 140)})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        drawLines();
        requestAnimationFrame(animate);
    }
    animate();
})();

// ═══════════════════════════════════════════
// HERO COUNTER ANIMATION
// ═══════════════════════════════════════════
function animateCounters() {
    $$('.hero-stat-num[data-count]').forEach(el => {
        const target = +el.dataset.count;
        let current = 0;
        const step = target / 40;
        const timer = setInterval(() => {
            current += step;
            if (current >= target) { current = target; clearInterval(timer); }
            el.textContent = Math.round(current);
        }, 30);
    });
}
animateCounters();

// ═══════════════════════════════════════════
// INPUT INTERACTIONS
// ═══════════════════════════════════════════

// Range sliders
boyInput.addEventListener('input', () => { boyVal.textContent = boyInput.value; });
yoshInput.addEventListener('input', () => { yoshVal.textContent = yoshInput.value; });

// Weight +/−
$('#weightMinus').addEventListener('click', () => {
    vaznInput.value = Math.max(20, (+vaznInput.value - 0.5).toFixed(1));
});
$('#weightPlus').addEventListener('click', () => {
    vaznInput.value = Math.min(300, (+vaznInput.value + 0.5).toFixed(1));
});

// Gender toggle
$$('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        $$('.gender-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Activity toggle
$$('.activity-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        $$('.activity-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// ═══════════════════════════════════════════
// CALCULATION FUNCTIONS
// ═══════════════════════════════════════════

function calcBMI(kg, cm) {
    return kg / ((cm / 100) ** 2);
}

function bmiCategory(bmi) {
    if (bmi < 18.5) return {
        toifa: "Ozg'in", badge: 'badge-blue', color: '#38bdf8',
        xabar: "Vazningiz me'yordan past. Sifatli ovqatlanish va kuch mashqlari tavsiya etiladi."
    };
    if (bmi < 25) return {
        toifa: 'Normal', badge: 'badge-green', color: '#34d399',
        xabar: "Tabriklaymiz! Vazningiz sog'lom me'yorda. Shu holatni saqlang!"
    };
    if (bmi < 30) return {
        toifa: 'Ortiqcha vazn', badge: 'badge-yellow', color: '#fbbf24',
        xabar: "Vazningiz me'yordan biroz yuqori. Muntazam jismoniy mashqlar va parhez tavsiya etiladi."
    };
    return {
        toifa: 'Semirish', badge: 'badge-red', color: '#f87171',
        xabar: "Salomatligingiz uchun shifokorga murojaat qilish tavsiya etiladi. Parhez va mashqlarni boshlang."
    };
}

function calcBMR(kg, cm, age, gender) {
    if (gender === 'Erkak')
        return 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age;
    return 447.593 + 9.247 * kg + 3.098 * cm - 4.330 * age;
}

function idealWeight(cm, gender) {
    const inch = cm / 2.54;
    const over60 = Math.max(0, inch - 60);
    const ideal = gender === 'Erkak' ? 50 + 2.3 * over60 : 45.5 + 2.3 * over60;
    return [+(ideal * 0.9).toFixed(1), +(ideal * 1.1).toFixed(1)];
}

// ═══════════════════════════════════════════
// SVG GAUGE
// ═══════════════════════════════════════════
function drawGauge(bmi, color) {
    const svg = $('#bmiGaugeSVG');
    svg.innerHTML = '';

    const cx = 150, cy = 150, r = 120;
    const startAngle = Math.PI;
    const endAngle = 2 * Math.PI;

    function arc(start, end, col, width) {
        const x1 = cx + r * Math.cos(start);
        const y1 = cy + r * Math.sin(start);
        const x2 = cx + r * Math.cos(end);
        const y2 = cy + r * Math.sin(end);
        const largeArc = end - start > Math.PI ? 1 : 0;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', col);
        path.setAttribute('stroke-width', width);
        path.setAttribute('stroke-linecap', 'round');
        svg.appendChild(path);
        return path;
    }

    // Background arcs
    const zones = [
        { start: 0,     end: 0.243, color: 'rgba(56,189,248,0.25)' },
        { start: 0.243, end: 0.429, color: 'rgba(52,211,153,0.25)' },
        { start: 0.429, end: 0.571, color: 'rgba(251,191,36,0.25)' },
        { start: 0.571, end: 1,     color: 'rgba(248,113,113,0.25)' },
    ];
    zones.forEach(z => {
        const s = startAngle + (endAngle - startAngle) * z.start;
        const e = startAngle + (endAngle - startAngle) * z.end;
        arc(s, e, z.color, 18);
    });

    // Needle value
    const pct = Math.min(Math.max((bmi - 10) / 35, 0), 1);
    const needleAngle = startAngle + (endAngle - startAngle) * pct;
    const needleLen = r - 10;
    const nx = cx + needleLen * Math.cos(needleAngle);
    const ny = cy + needleLen * Math.sin(needleAngle);

    // Needle line
    const needle = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    needle.setAttribute('x1', cx);
    needle.setAttribute('y1', cy);
    needle.setAttribute('x2', nx);
    needle.setAttribute('y2', ny);
    needle.setAttribute('stroke', color);
    needle.setAttribute('stroke-width', '4');
    needle.setAttribute('stroke-linecap', 'round');
    needle.style.filter = `drop-shadow(0 0 8px ${color})`;

    // Animate needle
    needle.style.transformOrigin = `${cx}px ${cy}px`;
    needle.style.transition = 'none';
    const startDeg = 180;
    const endDeg = 180 + pct * 180;
    needle.setAttribute('x2', cx + needleLen * Math.cos(startAngle));
    needle.setAttribute('y2', cy + needleLen * Math.sin(startAngle));
    svg.appendChild(needle);

    requestAnimationFrame(() => {
        needle.style.transition = 'all 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
        needle.setAttribute('x2', nx);
        needle.setAttribute('y2', ny);
    });

    // Center dot
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', cx);
    dot.setAttribute('cy', cy);
    dot.setAttribute('r', '10');
    dot.setAttribute('fill', color);
    dot.style.filter = `drop-shadow(0 0 10px ${color})`;
    svg.appendChild(dot);

    // Tip dot
    const tip = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    tip.setAttribute('cx', nx);
    tip.setAttribute('cy', ny);
    tip.setAttribute('r', '6');
    tip.setAttribute('fill', '#f0fdfa');
    tip.style.transition = 'all 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    tip.setAttribute('cx', cx + needleLen * Math.cos(startAngle));
    tip.setAttribute('cy', cy + needleLen * Math.sin(startAngle));
    svg.appendChild(tip);
    requestAnimationFrame(() => {
        tip.setAttribute('cx', nx);
        tip.setAttribute('cy', ny);
    });

    // Scale labels on arc
    const labels = [
        { val: '10', pct: 0 },
        { val: '18.5', pct: 0.243 },
        { val: '25', pct: 0.429 },
        { val: '30', pct: 0.571 },
        { val: '45', pct: 1 },
    ];
    labels.forEach(l => {
        const a = startAngle + (endAngle - startAngle) * l.pct;
        const lx = cx + (r + 22) * Math.cos(a);
        const ly = cy + (r + 22) * Math.sin(a);
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', lx);
        text.setAttribute('y', ly);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('alignment-baseline', 'middle');
        text.setAttribute('fill', '#94a3b8');
        text.setAttribute('font-size', '12');
        text.setAttribute('font-family', 'Inter, sans-serif');
        text.textContent = l.val;
        svg.appendChild(text);
    });
}

// ═══════════════════════════════════════════
// ANIMATED NUMBER
// ═══════════════════════════════════════════
function animateNumber(el, target, decimals = 0, duration = 1200) {
    const start = 0;
    const startTime = performance.now();
    function step(now) {
        const t = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
        const current = start + (target - start) * eased;
        if (decimals > 0) el.textContent = current.toFixed(decimals);
        else el.textContent = Math.round(current).toLocaleString();
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ═══════════════════════════════════════════
// EXERCISE DATA
// ═══════════════════════════════════════════
const EXERCISES = {
    "Ozg'in": [
        { icon: '🏋️', name: 'Kuch mashqlari', desc: "Haftada 3-4 marta og'irlik bilan mashq qiling" },
        { icon: '🥩', name: 'Oqsilli ovqatlanish', desc: "Har ovqatda tuxum, go'sht, sut mahsulotlari iste'mol qiling" },
        { icon: '🧘', name: 'Yoga va cho\'zish', desc: 'Mushak moslashuvchanligini oshiring' },
        { icon: '🥜', name: 'Kaloriyali gazaklar', desc: "Yong'oq, quritilgan meva, pishloq iste'mol qiling" },
    ],
    "Normal": [
        { icon: '🏃', name: 'Yugurish', desc: 'Haftada 3-5 marta 30 daqiqa yuguring' },
        { icon: '🚴', name: 'Velosiped haydash', desc: 'Yurak-qon tomir tizimini mustahkamlang' },
        { icon: '🏊', name: 'Suzish', desc: 'Butun tanani mashq qildiruvchi sport' },
        { icon: '🧘', name: 'Yoga', desc: 'Moslashuvchanlik va ruhiy salomatlik uchun' },
    ],
    "Ortiqcha vazn": [
        { icon: '🚶', name: 'Tez yurish', desc: 'Kuniga 45-60 daqiqa tez yuring' },
        { icon: '🏊', name: 'Suzish', desc: "Bo'g'imlarga kam yuk tushadigan sport" },
        { icon: '🥗', name: 'Parhez ovqatlanish', desc: "Sabzavot va mevalarni ko'proq iste'mol qiling" },
        { icon: '🧘', name: 'Pilates', desc: 'Ichki mushaklarni mustahkamlash uchun' },
    ],
    "Semirish": [
        { icon: '🚶', name: 'Piyoda yurish', desc: 'Kuniga kamida 30 daqiqa sekin yurish' },
        { icon: '🏊', name: 'Suvda mashqlar', desc: "Og'irlikni kamaytirish uchun eng xavfsiz sport" },
        { icon: '🩺', name: 'Shifokor maslahati', desc: 'Professional yordam olish muhim' },
        { icon: '🥗', name: 'Kaloriya nazorati', desc: 'Kunlik kaloriyani hisoblab ovqatlaning' },
    ],
};

// ═══════════════════════════════════════════
// HISTORY (localStorage)
// ═══════════════════════════════════════════
function getHistory() {
    try { return JSON.parse(localStorage.getItem('bmi_history') || '[]'); }
    catch { return []; }
}
function saveHistory(arr) {
    localStorage.setItem('bmi_history', JSON.stringify(arr));
}

// ═══════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════
function showToast(msg, icon = '✅') {
    const toast = $('#toast');
    $('#toastIcon').textContent = icon;
    $('#toastMsg').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ═══════════════════════════════════════════
// RENDER PROGRESS TABLE + CHART
// ═══════════════════════════════════════════
function renderProgress() {
    const history = getHistory();
    const tableWrap = $('#progressTableWrap');
    const chartWrap = $('#progressChartWrap');
    const empty = $('#progressEmpty');
    const clearBtn = $('#clearBtn');

    if (history.length === 0) {
        tableWrap.style.display = 'none';
        chartWrap.style.display = 'none';
        empty.style.display = '';
        clearBtn.style.display = 'none';
        return;
    }

    empty.style.display = 'none';
    tableWrap.style.display = '';
    clearBtn.style.display = '';

    // Table
    const tbody = $('#historyBody');
    tbody.innerHTML = '';
    [...history].reverse().forEach(r => {
        const cat = bmiCategory(r.bmi);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${r.sana}</td>
            <td>${r.boy} cm</td>
            <td>${r.vazn} kg</td>
            <td><span class="table-badge ${cat.badge}" style="background:${cat.color}20;color:${cat.color};border:1px solid ${cat.color}40;">${r.bmi.toFixed(1)}</span></td>
            <td>${r.toifa}</td>
            <td>${r.kaloriya} kkal</td>
        `;
        tbody.appendChild(tr);
    });

    // Chart (canvas)
    if (history.length >= 2) {
        chartWrap.style.display = '';
        drawProgressChart(history);
    } else {
        chartWrap.style.display = 'none';
    }
}

function drawProgressChart(history) {
    const canvas = $('#progressChart');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    const W = rect.width - 48;
    const H = 260;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const bmis = history.map(h => h.bmi);
    const labels = history.map(h => h.sana);
    const minB = Math.floor(Math.min(...bmis) - 2);
    const maxB = Math.ceil(Math.max(...bmis) + 2);
    const padL = 50, padR = 20, padT = 30, padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    // Grid
    ctx.strokeStyle = 'rgba(100,116,139,0.1)';
    ctx.lineWidth = 1;
    const gridSteps = 5;
    for (let i = 0; i <= gridSteps; i++) {
        const y = padT + (plotH / gridSteps) * i;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();
        const val = maxB - ((maxB - minB) / gridSteps) * i;
        ctx.fillStyle = '#64748b';
        ctx.font = '11px Inter';
        ctx.textAlign = 'right';
        ctx.fillText(val.toFixed(1), padL - 8, y + 4);
    }

    // Points
    const points = bmis.map((b, i) => ({
        x: padL + (plotW / (bmis.length - 1)) * i,
        y: padT + plotH - ((b - minB) / (maxB - minB)) * plotH,
    }));

    // Gradient fill under line
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, 'rgba(45,212,191,0.25)');
    grad.addColorStop(1, 'rgba(45,212,191,0)');
    ctx.beginPath();
    ctx.moveTo(points[0].x, padT + plotH);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        const xc = (points[i - 1].x + points[i].x) / 2;
        const yc = (points[i - 1].y + points[i].y) / 2;
        ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
    }
    ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dots + labels
    points.forEach((p, i) => {
        // glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(45,212,191,0.15)';
        ctx.fill();
        // dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();

        // X label
        ctx.fillStyle = '#64748b';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        const lbl = labels[i].split(' ')[0]; // date only
        ctx.fillText(lbl, p.x, H - 10);
    });

    // Title
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 12px Inter';
    ctx.textAlign = 'left';
    ctx.fillText('BMI o\'zgarishi', padL, 16);
}

// ═══════════════════════════════════════════
// SET MACRO RINGS
// ═══════════════════════════════════════════
function setMacroRings(kaloriya) {
    const circumference = 2 * Math.PI * 52; // 326.73

    const proteinG = Math.round((kaloriya * 0.30) / 4);
    const fatG = Math.round((kaloriya * 0.25) / 9);
    const carbG = Math.round((kaloriya * 0.45) / 4);

    $('#proteinVal').textContent = proteinG + 'g';
    $('#fatVal').textContent = fatG + 'g';
    $('#carbVal').textContent = carbG + 'g';

    // Animate ring fills (30%, 25%, 45% of circumference for visual effect — scaled to look good)
    setTimeout(() => {
        $('#proteinRing').style.strokeDashoffset = circumference * (1 - 0.30);
        $('#fatRing').style.strokeDashoffset = circumference * (1 - 0.25);
        $('#carbRing').style.strokeDashoffset = circumference * (1 - 0.45);
    }, 200);
}

// ═══════════════════════════════════════════
// MAIN CALCULATE
// ═══════════════════════════════════════════
calcBtn.addEventListener('click', () => {
    const boy = +boyInput.value;
    const vazn = +vaznInput.value;
    const yosh = +yoshInput.value;
    const jins = $('.gender-btn.active').dataset.gender;
    const faollik = +$('.activity-btn.active').dataset.val;

    // Validate
    if (vazn < 20 || vazn > 300) {
        showToast("Vazn noto'g'ri kiritildi!", '⚠️');
        return;
    }

    const bmi = calcBMI(vazn, boy);
    const cat = bmiCategory(bmi);
    const bmr = calcBMR(vazn, boy, yosh, jins);
    const kaloriya = Math.round(bmr * faollik);
    const [idealMin, idealMax] = idealWeight(boy, jins);
    const suv = (vazn * 0.033).toFixed(1);

    // Show section
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // BMI number
    animateNumber($('#bmiNumber'), bmi, 1, 1400);

    // Badge
    const badge = $('#bmiBadge');
    badge.className = 'bmi-badge ' + cat.badge;
    $('#bmiBadgeText').textContent = cat.toifa;

    // Advice
    $('#bmiAdvice').textContent = cat.xabar;

    // Gauge
    drawGauge(bmi, cat.color);

    // Stats
    animateNumber($('#statKaloriya'), kaloriya, 0, 1200);
    animateNumber($('#statBMR'), Math.round(bmr), 0, 1200);
    $('#statIdeal').textContent = `${idealMin} – ${idealMax}`;
    $('#statSuv').textContent = suv;

    // Stat bars
    setTimeout(() => {
        $('#statKaloriyaBar').style.width = Math.min(kaloriya / 40, 100) + '%';
        $('#statBMRBar').style.width = Math.min(bmr / 30, 100) + '%';
        $('#statIdealBar').style.width = '70%';
        $('#statSuvBar').style.width = Math.min(suv / 4 * 100, 100) + '%';
    }, 300);

    // BMI Scale pointer
    const pct = Math.min(Math.max((bmi - 10) / 35, 0), 1) * 100;
    setTimeout(() => {
        $('#bmiPointer').style.left = pct + '%';
        const pointerColors = { 'badge-blue': '#38bdf8', 'badge-green': '#34d399', 'badge-yellow': '#fbbf24', 'badge-red': '#f87171' };
        $('#bmiPointer').style.background = pointerColors[cat.badge] || '#2dd4bf';
        $('#bmiPointer').style.boxShadow = `0 0 16px ${pointerColors[cat.badge] || '#2dd4bf'}80`;
    }, 100);

    // Macros
    setMacroRings(kaloriya);

    // Motivation
    $('#motivationText').textContent = cat.xabar;

    // Goal
    const idealMid = (idealMin + idealMax) / 2;
    const farq = vazn - idealMid;
    const goalCard = $('#goalCard');
    if (farq > 2) {
        $('#goalIcon').textContent = '📉';
        $('#goalTitle').textContent = 'Vazn kamaytirish';
        $('#goalValue').textContent = Math.abs(farq).toFixed(1) + ' kg';
        $('#goalSub').textContent = 'Ideal vaznga yetish uchun kamaytirish kerak';
    } else if (farq < -2) {
        $('#goalIcon').textContent = '📈';
        $('#goalTitle').textContent = 'Vazn oshirish';
        $('#goalValue').textContent = Math.abs(farq).toFixed(1) + ' kg';
        $('#goalSub').textContent = 'Ideal vaznga yetish uchun oshirish kerak';
    } else {
        $('#goalIcon').textContent = '✅';
        $('#goalTitle').textContent = 'Vazn holati';
        $('#goalValue').textContent = 'Ideal!';
        $('#goalSub').textContent = "Vazningiz ideal oraliqda! Shu holatni saqlang.";
    }

    // Exercises
    const grid = $('#exerciseGrid');
    grid.innerHTML = '';
    const key = cat.toifa;
    const exercises = EXERCISES[key] || EXERCISES['Normal'];
    exercises.forEach((ex, i) => {
        const card = document.createElement('div');
        card.className = 'exercise-card glass-card';
        card.style.animationDelay = (i * 0.1) + 's';
        card.style.animation = `fadeInUp 0.5s ease-out ${i * 0.1}s both`;
        card.innerHTML = `
            <span class="exercise-emoji">${ex.icon}</span>
            <div class="exercise-name">${ex.name}</div>
            <div class="exercise-desc">${ex.desc}</div>
        `;
        grid.appendChild(card);
    });

    // Save to history
    const now = new Date();
    const sana = now.toLocaleString('uz-UZ', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const history = getHistory();
    history.push({ sana, boy, vazn, bmi, toifa: cat.toifa, kaloriya });
    saveHistory(history);
    renderProgress();

    showToast('Natijalar tayyor!', '🎉');
});

// ═══════════════════════════════════════════
// CLEAR HISTORY
// ═══════════════════════════════════════════
$('#clearBtn').addEventListener('click', () => {
    if (confirm("Barcha tarixni o'chirishni xohlaysizmi?")) {
        localStorage.removeItem('bmi_history');
        renderProgress();
        showToast("Tarix tozalandi", '🗑️');
    }
});

// ═══════════════════════════════════════════
// SCROLL TO TOP
// ═══════════════════════════════════════════
const scrollBtn = $('#scrollTopBtn');
window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('visible', window.scrollY > 400);
});
scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ═══════════════════════════════════════════
// INTERSECTION OBSERVER — reveal on scroll
// ═══════════════════════════════════════════
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.15 });

document.addEventListener('DOMContentLoaded', () => {
    $$('.glass-card, .section-header').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
    renderProgress();
});

// Resize handler for progress chart
window.addEventListener('resize', () => {
    const history = getHistory();
    if (history.length >= 2) drawProgressChart(history);
});
