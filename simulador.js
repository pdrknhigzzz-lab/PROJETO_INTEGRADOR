// Referências 2D organizadas por corte (linhas) e textura (colunas).
// As imagens de cada cor estão em img/simulador/.
const cortes = [
    { nome: 'Degradê', comprimento: 'Médio', descricao: 'Laterais mais baixas e topo preservado.' },
    { nome: 'Curto', comprimento: 'Curto', descricao: 'Visual prático e de comprimento reduzido.' },
    { nome: 'Camadas', comprimento: 'Médio', descricao: 'Camadas que criam movimento.' },
    { nome: 'Longo', comprimento: 'Longo', descricao: 'Comprimento maior e versátil.' }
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
const resumo = document.querySelector('#resumoVisual');

let categoria = 'corte';
let visual = { corte: cortes[0], cor: 'Preto', textura: 'Liso' };

function visualDaOpcao(valor) {
    if (categoria === 'corte') {
        return { ...visual, corte: cortes.find(corte => corte.nome === valor) };
    }

    if (categoria === 'comprimento') {
        const corte = cortes.find(item => item.comprimento === valor);
        return { ...visual, corte: corte || visual.corte };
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
    const valores = {
        corte: corte.nome,
        comprimento: corte.comprimento,
        cor,
        textura
    };

    mostrarEsboco(imagem, visual);
    imagem.setAttribute(
        'aria-label',
        'Referência com corte ' + corte.nome + ', comprimento ' +
        corte.comprimento + ', cor ' + cor + ' e textura ' + textura
    );

    const descricao = Object.values(valores).join(' · ');
    legenda.textContent = descricao;
    resumo.textContent = descricao;

    for (const botao of lista.children) {
        const escolha = visualDaOpcao(botao.value);
        mostrarEsboco(botao.querySelector('.esboco'), escolha);
        const selecionado = botao.value === valores[categoria];
        botao.setAttribute('aria-pressed', String(selecionado));
    }
}

function exibirOpcoes() {
    lista.replaceChildren();
    lista.setAttribute('aria-label', 'Opções de ' + categoria);

    for (const valor of opcoes[categoria]) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'opcao-estilo';
        botao.value = valor;
        botao.setAttribute('aria-pressed', 'false');

        const esboco = document.createElement('span');
        esboco.className = 'esboco';
        esboco.setAttribute('aria-hidden', 'true');

        const texto = document.createElement('span');
        texto.className = 'nome-opcao';
        texto.textContent = valor;

        botao.append(esboco, texto);
        lista.append(botao);
    }

    atualizarSelecao();
}

abas.forEach(aba => {
    aba.addEventListener('click', () => {
        categoria = aba.dataset.categoria;
        abas.forEach(item => item.setAttribute('aria-pressed', String(item === aba)));
        exibirOpcoes();
    });
});

lista.addEventListener('click', evento => {
    const botao = evento.target.closest('button.opcao-estilo');
    if (!botao) return;

    const novaSelecao = visualDaOpcao(botao.value);
    if (!novaSelecao.corte) return;

    visual = novaSelecao;
    atualizarSelecao();
});

exibirOpcoes();
