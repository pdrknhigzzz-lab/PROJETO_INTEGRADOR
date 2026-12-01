# Entrega 5 — Hairstyle
**Testes, avaliação e melhorias | 01/12/2026**

## Escopo e resultado
Revisão técnica iniciada na main, commit 5d26f47. Foram analisados os módulos de navegação, renderização, formulários, simulador, comparação, catálogo, API e esquema SQL, além das regras responsivas. O ambiente de teste isolado não teve acesso a um clone integral do repositório, aos binários Git LFS nem ao MySQL do grupo. Por isso, os testes de interface completa e persistência continuam pendentes.

## Testes e correções realizados
| Teste | Resultado |
| --- | --- |
| Regressão do componente de formulários no Chromium | Antes: 6/7; depois: 7/7. |
| Sintaxe do módulo dom.js (node --check) | Aprovado. |
| Referências de imagem new URL em oito arquivos | 35 referências, todas com arquivo existente no Git; 7 fora de site/ e armazenadas em Git LFS. |
| Empacotamento em ambiente de teste com imagens de exemplo | 7 imagens incluídas e 7 referências reescritas; exclusão de credenciais e mensagens confirmada; rejeição de ponteiro Git LFS confirmada. O ZIP real ainda precisa ser gerado. |
| Inspeção do CSS | Media queries e adaptação do menu/grids presentes. Teste visual em telas reais pendente. |
| Inspeção do PHP e SQL | API de sessão, validações, seis tabelas com chaves e timestamps presentes. Integração real pendente. |

## Melhorias aplicadas
- `591ff50`: corrigido o componente de renderização para preservar valores digitados quando o modelo não mudou; mantém a atualização de campos controlados.
- `e126c98`: corrigido o empacotamento para incluir as sete fotos recentes do simulador na pasta pública e ajustar o catálogo dentro do ZIP.
- `8cd8127`: criado `tests/formularios.html` para reproduzir o teste de regressão.
- README: instruções de WampServer, Git LFS, empacotamento e teste.

## Validação final pelo grupo
Marque após executar no WampServer com banco de teste vazio. Não execute testes automatizados contra banco de produção.
- [ ] Início, menus, rodapé, voltar e avançar, páginas Estilos, Cuidados, Sobre, Profissionais e Contato.
- [ ] Cadastro válido, campos vazios, senhas diferentes e e-mail repetido; login válido/inválido e logout.
- [ ] Simulador: corte, cor, textura, penteado, comprimento, formato de rosto, alternância foto/esboço.
- [ ] Perfil capilar e edição de perfil; salvar, favoritar, comparar, excluir visuais; confirmar persistência após recarregar e isolamento entre contas.
- [ ] Contato válido/inválido e registro com data no banco.
- [ ] Recuperação de senha por arquivo local, troca de senha e token inválido/reutilizado.
- [ ] Responsividade em 360, 390, 768, 1024 e 1366 px; menu, formulários, imagens, cards e botões sem cortes ou rolagem horizontal indevida.
- [ ] Gerar ZIP real: git lfs pull; python scripts/empacotar.py. Conferir fotos dentro do ZIP e abrir a versão extraída.
- [ ] Solicitar e registrar feedback de colegas e professor, corrigindo problemas apontados.

Teste de formulário: abra `http://localhost/hairstyle/tests/formularios.html` com repositório completo instalado no Apache. Para integração, utilize `tests/integration.py` com HAIRSTYLE_TEST_URL apontando para a pasta pública site/ e um banco separado, vazio; a recuperação deve operar em modo arquivo.

## Feedback
Colega(s): __________________ | Data: __________ | Observação e correção: __________________
Professor: __________________ | Data: __________ | Observação e correção: __________________

## Parecer
Correções específicas aprovadas nos testes isolados. Aprovação integral condicionada à validação no WampServer, ao ZIP com imagens originais e ao feedback do grupo/professor. Não se declara a aplicação completa aprovada sem esses resultados.
