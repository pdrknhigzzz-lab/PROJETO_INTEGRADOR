# Hairstyle — Consultoria Capilar

Site desenvolvido em HTML, CSS e JavaScript, com navegação por páginas e conteúdo de inspiração e orientação capilar.

## Áreas do site

- Início: apresentação da proposta Hairstyle.
- Estilos: catálogo de referências de cortes, cores, comprimentos, texturas e penteados.
- Cuidados: conteúdos, rotinas e produtos relacionados aos cuidados capilares.
- Para profissionais: apresentação da proposta para cabeleireiros, barbeiros e salões.
- Sobre: história e objetivos do projeto.
- Contato: formulário demonstrativo para dúvidas e parcerias.

## Como executar

O aplicativo está em `site/`. Instale as dependências com `npm install` e execute o projeto conforme os scripts disponíveis em `package.json`.

## Observações

- A versão estática pode ser apresentada diretamente pelo Live Server.
- Formulários, login e recursos de conta são demonstrativos.
- O catálogo apresenta referências e informações; não realiza transformação digital de fotografias.

## Estúdio 2D

O simulador combina fotografias de referência e um esboço que responde a corte, cor, comprimento, textura, penteado e formato de rosto. As fichas, as comparações e os favoritos ficam neste navegador. O estúdio funciona em um servidor estático, inclusive com Live Server abrindo `site/index.html`.

As referências otimizadas estão em `site/assets/images/simulator/`. Para as demais mídias do projeto, faça o checkout com Git LFS. Use `pnpm build` para gerar a versão de distribuição.
