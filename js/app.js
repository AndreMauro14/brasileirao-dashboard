document.addEventListener('DOMContentLoaded', async () => {
    try {
        const jogadores = await back4app.getAll();
        if (jogadores.length === 0) {
            console.log('Base vazia — importando CSV...');
            await importCSV();
            const imported = await back4app.getAll();
            initUI(imported);
        } else {
            initUI(jogadores);
        }
    } catch (err) {
        console.error('Erro Back4App:', err);
        const jogadores = await loadCSVLocal();
        initUI(jogadores);
    }

    loadJogadores();
    loadClassificacao();

    document.getElementById('searchNome').addEventListener('input', debounce(() => { currentPage = 0; loadJogadores(); }, 400));
    document.getElementById('filterTime').addEventListener('change', () => { currentPage = 0; loadJogadores(); });
    document.getElementById('filterPosicao').addEventListener('change', () => { currentPage = 0; loadJogadores(); });
});

async function initUI(jogadores) {
    buildCharts(jogadores);
    updateHeroStats(jogadores);
    populateFilters(jogadores);

    try {
        const regioes = await ibgeAPI.buildRegiaoData(jogadores);
        buildRegiao(regioes);
    } catch (err) {
        console.warn('Erro ao carregar API IBGE:', err);
    }
}

function updateHeroStats(jogadores) {
    document.getElementById('totalJogadores').textContent = jogadores.length;
    const times = new Set(jogadores.map(j => j.Time));
    document.getElementById('totalTimes').textContent = times.size;
    const gols = jogadores.reduce((s, j) => s + (j.Gols || 0), 0);
    document.getElementById('totalGols').textContent = gols;
    const assis = jogadores.reduce((s, j) => s + (j.Assis || 0), 0);
    document.getElementById('totalAssists').textContent = assis;
}

function populateFilters(jogadores) {
    const times = [...new Set(jogadores.map(j => j.Time))].sort();
    const posicoes = [...new Set(jogadores.map(j => j.Position))].sort();

    const timeSelect = document.getElementById('filterTime');
    times.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t; opt.textContent = t;
        timeSelect.appendChild(opt);
    });

    const posSelect = document.getElementById('filterPosicao');
    posicoes.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p; opt.textContent = p;
        posSelect.appendChild(opt);
    });
}

function loadClassificacao() {
    const tbody = document.getElementById('classificacaoBody');
    const standings = footballAPI.getStandings();
    tbody.innerHTML = standings.map(s => {
        const cls = s.pos <= 6 ? 'pos-libertadores' : s.pos <= 12 ? 'pos-sulamericana' : s.pos >= 17 ? 'pos-rebaixamento' : '';
        return `<tr class="${cls}">
            <td><strong>${s.pos}</strong></td>
            <td>${s.team}</td>
            <td>${s.p}</td>
            <td>${s.w}</td>
            <td>${s.d}</td>
            <td>${s.l}</td>
            <td>${s.gf}</td>
            <td>${s.gc}</td>
            <td>${s.gd > 0 ? '+' : ''}${s.gd}</td>
            <td><strong>${s.pts}</strong></td>
        </tr>`;
    }).join('');
}

async function importCSV() {
    try {
        const res = await fetch('data/dados_jogadores.csv');
        const text = await res.text();
        const rows = parseCSV(text);
        await back4app.batchImport(rows);
        console.log(`Importados ${rows.length} jogadores.`);
    } catch (err) {
        console.error('Erro ao importar CSV:', err);
    }
}

async function loadCSVLocal() {
    const res = await fetch('data/dados_jogadores.csv');
    const text = await res.text();
    return parseCSV(text);
}

function parseCSV(text) {
    const lines = text.trim().split('\n');
    return lines.slice(1).map(line => {
        const vals = line.split(',');
        return {
            Name: vals[0] || '',
            Idade: parseInt(vals[1]) || 0,
            Position: vals[2] || '',
            Time: vals[3] || '',
            Value: vals[4] || '',
            Gols: parseInt(vals[5]) || 0,
            Assis: parseInt(vals[6]) || 0,
            xG: parseFloat(vals[7]) || 0,
            xAG: parseFloat(vals[8]) || 0,
            Bloqueios: parseFloat(vals[9]) || 0
        };
    });
}

async function refreshCharts() {
    const all = await back4app.getAll();
    buildCharts(all);
    updateHeroStats(all);
    try {
        const regioes = await ibgeAPI.buildRegiaoData(all);
        buildRegiao(regioes);
    } catch (err) {}
}

function debounce(fn, ms) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), ms);
    };
}