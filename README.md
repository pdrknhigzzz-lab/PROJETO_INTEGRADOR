# Hairstyle — Consultoria Capilar

Interface em HTML, CSS e JavaScript nativo, integrada a PHP/MySQL. O simulador continua sendo 2D. Não é necessário instalar Node ou executar um build para usar o site com PHP.

## Para começar no XAMPP

1. Coloque a pasta do projeto em `C:\xampp\htdocs\hairstyle`.
2. Inicie **Apache** e **MySQL** no painel do XAMPP.
3. Abra `http://localhost/phpmyadmin`, crie um banco vazio chamado **hairstyle**, com collation **utf8mb4_unicode_ci**.
4. Selecione esse banco e importe **database/hairstyle.sql**. As seis tabelas serão criadas automaticamente.
5. Abra **http://localhost/hairstyle/** e crie sua conta pelo site.

A conexão já usa `127.0.0.1`, porta `3306`, banco `hairstyle`, usuário `root` e senha vazia. Se o seu MySQL usa outros dados, copie `site/api/config.local.example.php` para `site/api/config.local.php` e ajuste os campos. Não precisa alterar os formulários ou o JavaScript.

**PHP requer versão 8.1 ou superior, PDO e pdo_mysql.** O XAMPP com PHP 8.2 atende ao projeto. Live Server e Vite sozinhos não executam PHP: use o endereço `http://localhost/hairstyle/` para login e gravação no banco.

## O que está integrado

- Cadastro com hash de senha, e-mail único e criação automática do perfil capilar.
- Login com verificação de senha, sessão PHP, restauração após recarregar e logout.
- Edição do nome, e-mail, preferências, formato do rosto, textura e comprimento. Mudar e-mail exige a senha atual.
- Alteração da senha no perfil e recuperação por token de uso único, com validade de 30 minutos. A troca de senha invalida as outras sessões da conta.
- Salvamento de visuais individuais e comparações com dois itens; favoritos e exclusão com confirmação.
- Listas, favoritos e histórico de **visuais salvos** consultados na conta. Experimentações não salvas no simulador não são registradas como histórico.
- Contato gravado em `perguntas`, com identificação opcional da conta. As mensagens podem ser consultadas no phpMyAdmin; não existe painel administrativo nem envio automático de resposta.
- Cada operação de visual verifica o dono no servidor. Dados de conta não ficam no localStorage.
- Validação no PHP, consultas parametrizadas, proteção CSRF e bloqueio temporário após repetidos erros de login.

Os catálogos de estilos e cuidados continuam em JavaScript. Não exigem tabelas extras. A rotina exibida em Cuidados e Meu perfil permanece conteúdo orientativo, sem agenda ou diagnóstico individual.

## Banco: seis tabelas

| Tabela | Finalidade | Relação |
| --- | --- | --- |
| `usuarios` | Nome, e-mail único, hash da senha, datas e controle de sessão/login | Conta principal; PK `id` |
| `perfil_capilar` | Formato do rosto, tipo de cabelo, comprimento e preferências | Um por usuário (`usuario_id` único) |
| `visuais` | Nome, favorito, tipo e data de cada visual salvo | Vários por usuário |
| `visuais_itens` | Corte, cor, textura, penteado, comprimento e rosto | Um item por visual; dois por comparação |
| `perguntas` | Nome, e-mail, mensagem de contato e data | Conta opcional; aceita visitantes |
| `recuperacao_senha` | Hash do token, validade e uso | Vários registros por usuário; token só pode ser usado uma vez |

Use **InnoDB**, **utf8mb4** e **utf8mb4_unicode_ci**. As chaves e os índices já estão no SQL. Comprimento: `0` curto, `1` médio, `2` longo. Preferências são uma lista JSON em uma coluna TEXT para manter compatibilidade com MySQL e MariaDB. Datas são armazenadas em UTC; o navegador apresenta a data do visual para o usuário.

`database/hairstyle.sql` é para **um banco vazio**. Não apaga tabelas existentes e não faz migração automática de esquemas antigos com nomes iguais. Não importe por cima do banco anterior sem antes fazer backup e conferir suas colunas. Não há usuários ou senhas de exemplo no SQL: a primeira conta é criada no formulário de cadastro.

## Recuperação de senha no localhost

O envio funciona em modo de arquivo automaticamente quando o site é acessado no próprio computador por `localhost` ou `127.0.0.1`. Peça o link em **Esqueci minha senha** e abra o arquivo mais recente em **var/emails** na pasta do projeto. Copie o link desse arquivo para o navegador e defina uma nova senha.

Esse arquivo substitui a entrega de e-mail apenas para testes locais. O link não aparece na resposta da API. A pasta `var` é bloqueada pelo Apache e não é enviada no pacote público. As mensagens não são gravadas no Git. Em produção, configure e-mail e URL HTTPS conforme o tópico abaixo.

Se estiver usando PHP via terminal: `php -S localhost:8080 -t site`. Nesse caso, abra `http://localhost:8080/`. Para abrir pelo celular ou por outro computador, configure `app_url` e um serviço de e-mail; a detecção automática de recuperação local exige conexão do próprio computador.

## InfinityFree / hospedagem PHP

1. Crie um banco no painel da hospedagem. Ele pode receber um prefixo no nome.
2. Abra o phpMyAdmin da hospedagem, selecione o banco e importe o mesmo `database/hairstyle.sql`.
3. Envie o **conteúdo da pasta `site/`** para `htdocs` (ou a raiz pública definida pela hospedagem), incluindo `api/`, `assets/`, `index.html` e os `.htaccess`.
4. Copie `api/config.local.example.php` para **api/config.local.php**, no servidor, e preencha `db_host`, `db_port`, `db_name`, `db_user` e `db_password` com os dados fornecidos pelo painel. O host MySQL deve ser o do painel, não o endereço do site.
5. Configure `app_url` com a URL HTTPS exata da página inicial (sem `#/...`). No InfinityFree, a recuperação usa um provedor SMTP externo: preencha `mail_transport`, `mail_from`, `smtp_host`, `smtp_port`, `smtp_encryption`, `smtp_user` e `smtp_password`. O suporte já está implementado com PHPMailer incluído no projeto; você só precisa dos dados do provedor. Sem essas credenciais, login, cadastro e salvamentos funcionam, mas a recuperação por e-mail informa a indisponibilidade. Não é necessário SMTP para testar a recuperação no próprio localhost.
6. Abra o site, cadastre uma conta de teste e confira login, perfil, salvar visual, favoritos e contato.

Exemplo de `api/config.local.php` na hospedagem (substitua todos os exemplos pelos valores do seu painel):

```php
<?php
return [
    'db_host' => 'HOST_MYSQL_DO_PAINEL',
    'db_port' => '3306',
    'db_name' => 'NOME_COMPLETO_DO_BANCO',
    'db_user' => 'USUARIO_MYSQL_DO_PAINEL',
    'db_password' => 'SENHA_MYSQL_DO_PAINEL',
    'app_url' => 'https://SEU_DOMINIO/index.html',
    'mail_transport' => 'smtp',
    'mail_from' => 'REMETENTE_AUTORIZADO',
    'smtp_host' => 'HOST_DO_PROVEDOR_SMTP',
    'smtp_port' => '587',
    'smtp_encryption' => 'tls',
    'smtp_user' => 'USUARIO_SMTP',
    'smtp_password' => 'SENHA_SMTP',
];
```

Não envie `database/`, `tests/`, `scripts/`, `var/`, `.git/` ou credenciais de desenvolvimento para a raiz pública. O pacote de instalação inclui `site/` para publicação e `database/` com o SQL. No XAMPP, extraia a pasta inteira `hairstyle` em `htdocs`; na hospedagem, envie apenas o conteúdo de `site/`. Não abra arquivos PHP como páginas de confirmação: o front-end consome a API e mostra mensagens na própria tela.

## Estrutura e desenvolvimento

### Aparência

O botão de lua/sol no cabeçalho alterna entre modo claro e escuro. A escolha é salva neste navegador, vale para todas as páginas e se sincroniza entre abas da mesma origem. No primeiro acesso, o site segue o tema do sistema.

O tema é aplicado antes de carregar o aplicativo para evitar o flash claro. Fotos, cores de cabelo, formulários preenchidos e configurações do simulador são preservados. Se o navegador bloquear o armazenamento, a troca continua funcionando durante a navegação, mas pode não ser mantida após recarregar a página.

Teste opcional de interface: instale Playwright (`npm install --no-save playwright` e `npx playwright install chromium`), execute `pnpm build` e depois `node tests/theme.mjs`. O teste usa respostas simuladas da API e não altera o banco. Confere os dois pontos de entrada, o build, sincronização, armazenamento bloqueado, formulários, modais e as 17 páginas em seis larguras de tela, nos dois temas.

### Arquivos e prévia

- `site/index.html`: entrada pública. O `index.html` da raiz também abre o aplicativo no XAMPP.
- `site/api/index.php`: API JSON; `bootstrap.php` cuida da sessão/conexão e `functions.php` implementa as operações.
- `site/api/config.php`: valores padrão; `config.local.php` sobrescreve os dados e fica fora do Git.
- `site/assets/lib/api.js`: chamadas HTTP com cookie de sessão e token CSRF.
- `site/assets/lib/store.js`: estado da interface sincronizado com a API.
- `site/assets/pages/`: páginas existentes com formulários integrados.
- `database/hairstyle.sql`: esquema pronto para importar.
- `tests/integration.py`: teste de integração HTTP; cria contas e mensagens e deve usar **somente banco de teste**.

Para a prévia do front-end: `npm install` e `npm run dev`. Para a API durante o desenvolvimento com Vite, execute PHP apontando para `site/` e informe `PHP_API_URL=http://127.0.0.1:8080` ao iniciar o Vite. Vite sem PHP não simula login nem salvamentos.

`pnpm build` gera `dist/` e copia os arquivos PHP para `dist/api/`. A configuração local não entra no build: configure a conexão no servidor. Para publicar, também é válido enviar diretamente `site/`, sem build.

As imagens prontas para publicação em `site/assets/images/` são arquivos reais. A pasta `imagem/` guarda originais que podem usar Git LFS. Componentes 3D antigos sem uso foram removidos; o esboço e as referências do simulador 2D foram preservados.

PHPMailer é distribuído sob LGPL-2.1; licença e identificação da versão estão em `site/api/vendor/PHPMailer/`. O transporte SMTP usa TLS e mantém a validação de certificado. Referência da hospedagem: https://forum.infinityfree.com/t/support-for-php-mailer/115366

## WampServer e Entrega 5

No WampServer, coloque a pasta do projeto em `C:\wamp64\www\hairstyle` (ou na pasta www da sua instalação), inicie Apache e MySQL/MariaDB e siga a mesma importação SQL acima. Abra `http://localhost/hairstyle/`.

As sete fotos recentes de cores e penteados ficam em `imagem/` e usam Git LFS. Para gerar um ZIP independente dos originais, execute `git lfs pull` e depois `python scripts/empacotar.py`. O pacote gerado em `build/Hairstyle-PHP.zip` coloca essas imagens em `site/assets/images/simulator/` e ajusta o catálogo dentro do ZIP. Para hospedagem, envie o conteúdo de `site/` **extraído desse pacote**, não a pasta site original sem as sete fotos.

Teste de regressão de formulário: com Apache iniciado e o repositório completo na pasta www, abra `http://localhost/hairstyle/tests/formularios.html`. O teste usa o módulo real de renderização. O registro e o roteiro de validação da Entrega 5 ficam em `docs/ENTREGA-5.md`.

### Atualização no localhost

Atualize a branch `feat/modo-escuro` também na pasta `C:\wamp64\www\PROJETO_INTEGRADOR`, incluindo o `index.html` da raiz e os arquivos `.htaccess`. Abra `http://localhost/PROJETO_INTEGRADOR/` e pressione **Ctrl + F5**. O Apache prioriza o `index.html` do aplicativo; as entradas de JavaScript e CSS do tema têm versão para evitar arquivos antigos em cache. Live Server e localhost usam origens diferentes, portanto cada um guarda sua própria escolha de tema.
