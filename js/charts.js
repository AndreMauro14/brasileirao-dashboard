const CHART_COLORS = [
    '#f0ad2a', '#58a6ff', '#3fb950', '#f85149', '#bc8cff',
    '#ff7b72', '#79c0ff', '#7ee787', '#ffa657', '#d2a8ff',
    '#a5d6ff', '#56d364', '#ffc658', '#ff9bce', '#98e4ff',
    '#b1bac4', '#f0883e', '#db61a2', '#8b949e', '#c9d1d9'
];

const chartInstances = {};

function destroyChart(id) {
    if (chartInstances[id]) {
        chartInstances[id].destroy();
        delete chartInstances[id];
    }
}

function buildCharts(jogadores) {
    buildArtilheiros(jogadores);
    buildGolsTimes(jogadores);
    buildPosicoes(jogadores);
    buildXgGols(jogadores);
    buildValor(jogadores);
}

function buildArtilheiros(data) {
    destroyChart('chartArtilheiros');
    const top = [...data].sort((a, b) => b.Gols - a.Gols).slice(0, 10);
    const ctx = document.getElementById('chartArtilheiros').getContext('2d');
    chartInstances['chartArtilheiros'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: top.map(j => j.Name),
            datasets: [{ label: 'Gols', data: top.map(j => j.Gols), backgroundColor: CHART_COLORS[0], borderRadius: 4, barThickness: 18 }]
        },
        options: {
            indexAxis: 'y', responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } },
                y: { ticks: { color: '#e6edf3', font: { size: 11 } }, grid: { display: false } }
            }
        }
    });
    document.getElementById('chartArtilheiros').parentElement.style.height = '320px';
}

function buildGolsTimes(data) {
    destroyChart('chartGolsTimes');
    const times = {};
    data.forEach(j => { times[j.Time] = (times[j.Time] || 0) + j.Gols; });
    const sorted = Object.entries(times).sort((a, b) => b[1] - a[1]);
    const ctx = document.getElementById('chartGolsTimes').getContext('2d');
    chartInstances['chartGolsTimes'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(s => s[0]),
            datasets: [{ label: 'Gols', data: sorted.map(s => s[1]), backgroundColor: CHART_COLORS.slice(0, sorted.length), borderRadius: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#8b949e', font: { size: 9 }, maxRotation: 45 }, grid: { display: false } },
                y: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } }
            }
        }
    });
    document.getElementById('chartGolsTimes').parentElement.style.height = '320px';
}

function buildPosicoes(data) {
    destroyChart('chartPosicoes');
    const pos = {};
    data.forEach(j => { pos[j.Position] = (pos[j.Position] || 0) + 1; });
    const sorted = Object.entries(pos).sort((a, b) => b[1] - a[1]);
    const ctx = document.getElementById('chartPosicoes').getContext('2d');
    chartInstances['chartPosicoes'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: sorted.map(s => s[0]),
            datasets: [{ data: sorted.map(s => s[1]), backgroundColor: CHART_COLORS.slice(0, sorted.length), borderWidth: 0 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'right', labels: { color: '#8b949e', font: { size: 10 }, boxWidth: 12, padding: 6 } } }
        }
    });
    document.getElementById('chartPosicoes').parentElement.style.height = '280px';
}

function buildXgGols(data) {
    destroyChart('chartXgGols');
    const atacantes = data.filter(j =>
        ['Centre-Forward', 'Left Winger', 'Right Winger', 'Second Striker', 'Attacking Midfield'].includes(j.Position) &&
        (j.Gols > 0 || j.xG > 0)
    );
    const ctx = document.getElementById('chartXgGols').getContext('2d');
    chartInstances['chartXgGols'] = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Jogador',
                data: atacantes.map(j => ({ x: j.xG, y: j.Gols, name: j.Name })),
                backgroundColor: 'rgba(240, 173, 42, 0.6)', borderColor: '#f0ad2a', pointRadius: 5, pointHoverRadius: 8
            }, {
                label: 'Linha xG = Gols',
                data: [{ x: 0, y: 0 }, { x: 20, y: 20 }],
                type: 'line', borderColor: 'rgba(255,255,255,0.15)', borderDash: [5, 5], pointRadius: 0, fill: false
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (ctx) => { if (ctx.dataset.label === 'Linha xG = Gols') return ''; const p = ctx.raw; return `${p.name}: xG ${p.x.toFixed(1)}, Gols ${p.y}`; } } }
            },
            scales: {
                x: { title: { display: true, text: 'xG', color: '#8b949e' }, ticks: { color: '#8b949e' }, grid: { color: '#21262d' } },
                y: { title: { display: true, text: 'Gols', color: '#8b949e' }, ticks: { color: '#8b949e' }, grid: { color: '#21262d' } }
            }
        }
    });
    document.getElementById('chartXgGols').parentElement.style.height = '280px';
}

function buildValor(data) {
    destroyChart('chartValor');
    const times = {}, counts = {};
    data.forEach(j => {
        const v = parseValue(j.Value);
        if (v > 0) { times[j.Time] = (times[j.Time] || 0) + v; counts[j.Time] = (counts[j.Time] || 0) + 1; }
    });
    const avg = Object.keys(times).map(t => ({ team: t, avg: times[t] / counts[t] })).sort((a, b) => b.avg - a.avg).slice(0, 10);
    const ctx = document.getElementById('chartValor').getContext('2d');
    chartInstances['chartValor'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: avg.map(t => t.team),
            datasets: [{ label: '€M (Média)', data: avg.map(t => +(t.avg).toFixed(2)), backgroundColor: '#58a6ff', borderRadius: 4 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#8b949e', font: { size: 9 }, maxRotation: 45 }, grid: { display: false } },
                y: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } }
            }
        }
    });
    document.getElementById('chartValor').parentElement.style.height = '280px';
}

function buildRegiao(regioes) {
    destroyChart('chartRegiao');
    const entries = Object.entries(regioes).sort((a, b) => b[1] - a[1]);
    const ctx = document.getElementById('chartRegiao').getContext('2d');
    chartInstances['chartRegiao'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: entries.map(e => e[0]),
            datasets: [{ label: 'Jogadores', data: entries.map(e => e[1]), backgroundColor: ['#f0ad2a', '#3fb950', '#58a6ff', '#f85149', '#bc8cff'], borderRadius: 6 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: '#e6edf3' }, grid: { display: false } },
                y: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } }
            }
        }
    });
    document.getElementById('chartRegiao').parentElement.style.height = '280px';
}

function parseValue(val) {
    if (!val) return 0;
    val = val.replace('€', '').trim();
    if (val.includes('m')) return parseFloat(val.replace('m', ''));
    if (val.includes('k')) return parseFloat(val.replace('k', '')) / 1000;
    return 0;
}