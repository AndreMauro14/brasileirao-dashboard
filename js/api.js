// Back4App CRUD
const back4app = {
    headers() {
        return {
            'X-Parse-Application-Id': BACK4APP.APP_ID,
            'X-Parse-Javascript-Key': BACK4APP.JS_KEY,
            'Content-Type': 'application/json'
        };
    },

    async create(data) {
        const res = await fetch(`${BACK4APP.BASE_URL}/classes/${BACK4APP.CLASS}`, {
            method: 'POST',
            headers: this.headers(),
            body: JSON.stringify(data)
        });
        return res.json();
    },

    async list({ skip = 0, limit = 15, nome = '', time = '', posicao = '' } = {}) {
        const where = {};
        if (nome) where.Name = { $regex: nome, $options: 'i' };
        if (time) where.Time = time;
        if (posicao) where.Position = posicao;

        const params = new URLSearchParams({
            limit, skip, order: '-Gols', count: 1,
            where: JSON.stringify(where)
        });

        const res = await fetch(`${BACK4APP.BASE_URL}/classes/${BACK4APP.CLASS}?${params}`, {
            headers: this.headers()
        });
        return res.json();
    },

    async update(id, data) {
        const res = await fetch(`${BACK4APP.BASE_URL}/classes/${BACK4APP.CLASS}/${id}`, {
            method: 'PUT',
            headers: this.headers(),
            body: JSON.stringify(data)
        });
        return res.json();
    },

    async remove(id) {
        const res = await fetch(`${BACK4APP.BASE_URL}/classes/${BACK4APP.CLASS}/${id}`, {
            method: 'DELETE',
            headers: this.headers()
        });
        return res.json();
    },

    async getAll() {
        let all = [];
        let skip = 0;
        const limit = 1000;
        while (true) {
            const params = new URLSearchParams({ limit, skip, order: '-Gols' });
            const res = await fetch(`${BACK4APP.BASE_URL}/classes/${BACK4APP.CLASS}?${params}`, {
                headers: this.headers()
            });
            const data = await res.json();
            if (!data.results || data.results.length === 0) break;
            all = all.concat(data.results);
            if (data.results.length < limit) break;
            skip += limit;
        }
        return all;
    },

    async batchImport(rows) {
        const batchSize = 50;
        for (let i = 0; i < rows.length; i += batchSize) {
            const batch = rows.slice(i, i + batchSize);
            const requests = batch.map(row => ({
                method: 'POST',
                path: `/classes/${BACK4APP.CLASS}`,
                body: row
            }));
            await fetch(`${BACK4APP.BASE_URL}/batch`, {
                method: 'POST',
                headers: this.headers(),
                body: JSON.stringify({ requests })
            });
        }
    }
};

// API IBGE
const ibgeAPI = {
    timesEstados: {
        'Flamengo': 'RJ', 'Fluminense': 'RJ', 'Botafogo (RJ)': 'RJ', 'Vasco da Gama': 'RJ',
        'Palmeiras': 'SP', 'Corinthians': 'SP', 'São Paulo': 'SP', 'Red Bull Bragantino': 'SP',
        'Atlético Mineiro': 'MG', 'Cruzeiro': 'MG',
        'Grêmio': 'RS', 'Internacional': 'RS', 'Juventude': 'RS',
        'Bahia': 'BA', 'Vitória': 'BA',
        'Fortaleza': 'CE',
        'Athletico Paranaense': 'PR',
        'Criciúma': 'SC',
        'Cuiabá': 'MT',
        'Atlético Goianiense': 'GO'
    },

    async buildRegiaoData(jogadores) {
        const res = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
        const estados = await res.json();

        const regioes = {};
        jogadores.forEach(j => {
            const uf = this.timesEstados[j.Time];
            if (!uf) return;
            const estado = estados.find(e => e.sigla === uf);
            if (!estado) return;
            const regiao = estado.regiao.nome;
            regioes[regiao] = (regioes[regiao] || 0) + 1;
        });

        return regioes;
    }
};

// Classificação Brasileirão 2024
const footballAPI = {
    getStandings() {
        return [
            { pos: 1,  team: 'Botafogo',            p: 38, w: 23, d: 10, l: 5,  gf: 59, gc: 29, gd: 30,  pts: 79 },
            { pos: 2,  team: 'Palmeiras',            p: 38, w: 22, d: 7,  l: 9,  gf: 60, gc: 33, gd: 27,  pts: 73 },
            { pos: 3,  team: 'Flamengo',             p: 38, w: 20, d: 10, l: 8,  gf: 61, gc: 42, gd: 19,  pts: 70 },
            { pos: 4,  team: 'Fortaleza',            p: 38, w: 19, d: 11, l: 8,  gf: 53, gc: 39, gd: 14,  pts: 68 },
            { pos: 5,  team: 'Internacional',        p: 38, w: 18, d: 11, l: 9,  gf: 53, gc: 36, gd: 17,  pts: 65 },
            { pos: 6,  team: 'São Paulo',            p: 38, w: 17, d: 8,  l: 13, gf: 53, gc: 43, gd: 10,  pts: 59 },
            { pos: 7,  team: 'Corinthians',          p: 38, w: 15, d: 11, l: 12, gf: 54, gc: 45, gd: 9,   pts: 56 },
            { pos: 8,  team: 'Bahia',                p: 38, w: 15, d: 8,  l: 15, gf: 49, gc: 49, gd: 0,   pts: 53 },
            { pos: 9,  team: 'Cruzeiro',             p: 38, w: 14, d: 10, l: 14, gf: 43, gc: 41, gd: 2,   pts: 52 },
            { pos: 10, team: 'Vasco da Gama',        p: 38, w: 14, d: 8,  l: 16, gf: 43, gc: 56, gd: -13, pts: 50 },
            { pos: 11, team: 'Vitória',              p: 38, w: 13, d: 8,  l: 17, gf: 45, gc: 52, gd: -7,  pts: 47 },
            { pos: 12, team: 'Atlético Mineiro',     p: 38, w: 11, d: 14, l: 13, gf: 47, gc: 54, gd: -7,  pts: 47 },
            { pos: 13, team: 'Fluminense',           p: 38, w: 12, d: 10, l: 16, gf: 33, gc: 39, gd: -6,  pts: 46 },
            { pos: 14, team: 'Grêmio',               p: 38, w: 12, d: 9,  l: 17, gf: 44, gc: 50, gd: -6,  pts: 45 },
            { pos: 15, team: 'Juventude',            p: 38, w: 11, d: 12, l: 15, gf: 48, gc: 59, gd: -11, pts: 45 },
            { pos: 16, team: 'Red Bull Bragantino',  p: 38, w: 10, d: 14, l: 14, gf: 44, gc: 48, gd: -4,  pts: 44 },
            { pos: 17, team: 'Athletico Paranaense', p: 38, w: 11, d: 9,  l: 18, gf: 40, gc: 46, gd: -6,  pts: 42 },
            { pos: 18, team: 'Criciúma',             p: 38, w: 9,  d: 11, l: 18, gf: 42, gc: 61, gd: -19, pts: 38 },
            { pos: 19, team: 'Atlético Goianiense',  p: 38, w: 7,  d: 9,  l: 22, gf: 29, gc: 58, gd: -29, pts: 30 },
            { pos: 20, team: 'Cuiabá',               p: 38, w: 6,  d: 12, l: 20, gf: 29, gc: 49, gd: -20, pts: 30 },
        ];
    }
};