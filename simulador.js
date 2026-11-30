// Nos esboços, cada linha representa um corte e cada coluna uma textura.
const cortes = [
    { nome: 'Degradê', comprimento: 'Médio' },
    { nome: 'Curto', comprimento: 'Curto' },
    { nome: 'Camadas', comprimento: 'Médio' },
    { nome: 'Longo', comprimento: 'Longo' }
];
const opcoes = {
    corte: cortes.map(corte => corte.nome),
    comprimento: ['Curto', 'Médio', 'Longo'],
    cor: ['Preto', 'Castanho', 'Loiro', 'Ruivo'],
    textura: ['Liso', 'Ondulado', 'Cacheado', 'Crespo']
};

const abas = document.querySelectorAll('.abas button');
const lista = document.querySelector('#opcoes');
const imagem = document.querySelector('#imagemModelo');
const legenda = document.querySelector('#modelo');
let categoria = 'corte';
let visual = { corte: cortes[0], cor: 'Preto', textura: 'Liso' };

function visualDaOpcao(valor) {
    if (categoria === 'corte') {
        return { ...visual, corte: cortes.find(corte => corte.nome === valor) };
    }
    if (categoria === 'comprimento') {
        const corte = visual.corte.comprimento === valor
            ? visual.corte
            : cortes.find(item => item.comprimento === valor);
        return { ...visual, corte };
    }
    return { ...visual, [categoria]: valor };
}

function mostrarEsboco(elemento, escolha) {
    const linha = cortes.indexOf(escolha.corte);
    const coluna = opcoes.textura.indexOf(escolha.textura);
    elemento.style.backgroundImage = 'url("img/simulador/' + escolha.cor.toLowerCase() + '.webp")';
    elemento.style.backgroundPosition = (coluna * 100 / 3) + '% ' + (linha * 100 / 3) + '%';
}

function atualizarSelecao() {
    const { corte, cor, textura } = visual;
    const valores = { corte: corte.nome, comprimento: corte.comprimento, cor, textura };
    mostrarEsboco(imagem, visual);
    imagem.setAttribute('aria-label', 'Esboço com corte ' + corte.nome + ', comprimento ' +
        corte.comprimento + ', cor ' + cor + ' e textura ' + textura);
    legenda.textContent = Object.values(valores).join(' · ');

    for (const botao of lista.children) {
        mostrarEsboco(botao.querySelector('.esboco'), visualDaOpcao(botao.value));
        botao.setAttribute('aria-pressed', String(botao.value === valores[categoria]));
    }
}

function exibirOpcoes() {
    lista.replaceChildren();
    lista.setAttribute('aria-label', 'Opções de ' + categoria);
    for (const valor of opcoes[categoria]) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'corte';
        botao.value = valor;
        const esboco = document.createElement('span');
        esboco.className = 'esboco';
        esboco.setAttribute('aria-hidden', 'true');
        botao.append(esboco, valor);
        lista.append(botao);
    }
    atualizarSelecao();
}

abas.forEach(aba => aba.addEventListener('click', () => {
    categoria = aba.dataset.categoria;
    abas.forEach(item => item.setAttribute('aria-pressed', String(item === aba)));
    exibirOpcoes();
}));

lista.addEventListener('click', evento => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    visual = visualDaOpcao(botao.value);
    atualizarSelecao();
});

exibirOpcoes();
