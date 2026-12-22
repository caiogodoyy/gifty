# CLAUDE.md - Gifty

> **Manutenção deste arquivo:** sempre que houver mudanças relevantes no app (novas funcionalidades, alterações no schema, nas regras de sigilo/autorização, nas variáveis de ambiente, nos comandos ou na estrutura de pastas), atualize este `CLAUDE.md` na mesma tarefa.

## Visão Geral
**Gifty** é um app web em português (pt-BR) de listas de presentes em grupo (família e amigos) com **reserva secreta** e **amigo secreto**. Quem ganha o presente nunca vê o que foi reservado por outros. O app foi pensado para rodar 100% nos planos gratuitos da Vercel e do Turso.

## Stack
- Next.js 16 (App Router, Server Components, Server Actions, Turbopack) + React 19 (Node >= 20.9)
- Tailwind CSS 3
- Turso (LibSQL) + Drizzle ORM (`dialect: "turso"`; em dev local use `file:local.db`)
- Auth própria: bcryptjs (cost 10) + JWT HS256 (`jose`) em cookie httpOnly
- Vitest para testes unitários
- TypeScript; alias `@/*` → `src/*`

## Comandos
- `npm install` — instala dependências
- `cp .env.example .env` — preencher variáveis
- `npm run db:push` — aplica o schema Drizzle no banco (não há migrations versionadas; `drizzle/` não existe). **Cuidado:** o `drizzle-kit push` trata coluna `NOT NULL` com `.default(0)` como "sem padrão" e, se a tabela tiver linhas, gera `DELETE FROM <tabela>` e pede confirmação. Ao ver o aviso de perda de dados, **não confirme**: aplique à mão só os comandos seguros (`CREATE TABLE`, `ALTER TABLE ... ADD ... DEFAULT`) e confira depois que os dados continuam lá.
- `npm run dev` — servidor em http://localhost:3000
- `npm run build` / `npm run start` — build e serve de produção
- `npm run lint` — apenas checagem de tipos (`tsc --noEmit`), sem ESLint
- `npm test` — `vitest run`
- `npm run test:coverage` — testes com cobertura (`coverage/lcov.info`, config em `vitest.config.ts`)

## Variáveis de Ambiente
| Variável | Descrição |
| --- | --- |
| `TURSO_DATABASE_URL` | `libsql://...` ou `file:local.db` (padrão se ausente) |
| `TURSO_AUTH_TOKEN` | Token do Turso (desnecessário com `file:`) |
| `AUTH_SECRET` | Segredo do JWT, mínimo 16 caracteres; `jwt.ts` lança erro se ausente/curto |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Envio do e-mail de redefinição via SMTP (nodemailer; porta padrão 465). Sem `SMTP_HOST` em dev, o link é impresso no console; em produção o envio falha |
| `EMAIL_FROM` | Remetente (padrão: `SMTP_USER`) |
| `SUPPORT_EMAIL` | Destino das mensagens de "Falar com o suporte" (padrão: `EMAIL_FROM`, depois `SMTP_USER`). A resposta vai para o e-mail de quem escreveu (`replyTo`) |
| `APP_URL` | URL pública usada no link de redefinição (padrão `http://localhost:3000`) |

## Funcionalidades
- **Conta:** cadastro em 2 etapas (nome, e-mail e senha; depois data de nascimento, obrigatória, e tamanhos de blusa, calça e calçado, opcionais e sem indicação disso na tela) e login com e-mail e senha; sessão JWT de 30 dias. Senha: 8+ caracteres, letras, números e ao menos uma maiúscula (`lib/validation.ts`, também usada para validação em tempo real nos formulários). Em `/profile` é possível editar nome/e-mail/data de nascimento e alterar a senha (alterar a senha derruba as outras sessões e mantém a do aparelho atual). Trocar o e-mail exige a senha atual e **confirmação por link enviado ao endereço novo**: nome e nascimento valem na hora, mas o e-mail só muda quando o link é confirmado.
- **Esqueci a senha:** `/forgot-password` envia um link (`/reset-password?token=...`) válido por 15 min e de uso único; só o SHA-256 do token fica em `password_resets`. A resposta é a mesma exista o e-mail ou não. A página `/reset-password` valida o token ao abrir (`findValidReset`) e mostra "Link inválido ou expirado" se ele faltar, já tiver sido usado ou estiver vencido; a action valida de novo no envio. Pedir novo link invalida os anteriores; há intervalo mínimo de 60 s por usuário (`RESET_COOLDOWN_SECONDS` em `actions/auth.ts`): dentro dele nada é enviado e a resposta é a mesma (sem aviso do servidor, para não revelar quem tem conta); a tela (`ForgotPasswordForm`) desabilita o botão por 60 s após qualquer envio, com "Reenviar em Ns". O e-mail (`lib/resetPasswordEmail.ts`) usa a logo em PNG (`APP_URL` + `/web-app-manifest-192x192.png`), pois clientes de e-mail não aceitam SVG; a imagem só aparece com `APP_URL` público (o Gmail não alcança `localhost`; sem ela o e-mail mostra o texto alternativo "Gifty"); redefinir apaga todos os tokens do usuário. Redefinir a senha sobe `users.session_version` e **invalida as sessões JWT já emitidas** (o token leva `sv`; `getCurrentUser` compara com o banco).
- **Troca de e-mail:** `updateAccount` valida senha atual e unicidade, grava o pedido em `email_changes` (só o SHA-256 do token; vale 60 min, uso único, o pedido mais recente invalida os anteriores) e envia `lib/confirmEmailEmail.ts` ao endereço novo; intervalo mínimo de 60 s (aqui o erro "Aguarde 1 minuto" aparece, pois o usuário está logado). A página pública `/confirm-email?token=...` mostra um botão e só confirma ao clicar (leitores de e-mail que pré-visitam links não confirmam sozinhos); `confirmEmail` (em `actions/auth.ts`, sem `requireUser`: o token prova a posse do e-mail) confere de novo se o e-mail continua livre. Confirmar a troca sobe `session_version` e derruba as sessões abertas (login de novo com o e-mail novo). Os e-mails compartilham `lib/emailLayout.ts`.
- **Campos obrigatórios:** use sempre `components/useRequiredFields.tsx` (espalhar no `<form>` e marcar os campos com `required`): no envio, o que estiver vazio ou inválido ganha contorno vermelho e treme, sem enviar. Não desabilite o botão de envio por campo faltando. A action continua validando no servidor. Formulários de edição (perfil, medidas, desejo) usam `components/useHasChanges.tsx`: o botão "Salvar" fica apagado e desabilitado (`SubmitButton blocked`) enquanto nada mudou; todo valor é comparado com `trim()`, então espaços ou quebras de linha nas pontas não contam como mudança. Contas antigas podem não ter nascimento/tamanhos; no perfil a data de nascimento é obrigatória para salvar os dados da conta. Os tamanhos são opcionais no cadastro e no perfil.
- **UI (mobile-first, coluna `max-w-md`):** segue o redesign de `docs/specs/redesign-visual.md` (a partir das telas do projeto "Gifty Listas de Presentes" no Google Stitch). Header fixo com logo + avatar, barra inferior flutuante (Grupos / Minha Lista / Perfil) em `components/Nav.tsx` e botões fixos no canto inferior direito (`FloatingBar`/`FloatingButton`) que abrem popups (`components/Modal.tsx`): "+ Novo desejo" (`AddItemButton`) e, em Grupos, "Entrar em grupo" e "+ Criar grupo" (`GroupActionButtons`, folhas; ocultos ao atingir `MAX_GROUPS`, também quando não há grupos). A seleção de texto é bloqueada, exceto no código de convite, no nome e na descrição do desejo (folha de detalhe), na descrição do membro e nos campos de formulário. O zoom da página é bloqueado (viewport em `app/layout.tsx` + `touch-action` em `globals.css`). Tokens (cores, tipografia Inter, raios, sombras) em `tailwind.config.ts`; classes em `globals.css`.
- **Orientação:** `site.webmanifest` tem `"orientation": "portrait"` (trava só no app instalado); no navegador a página pode girar.
- **Logo:** `components/Logo.tsx` (marca + "Gifty"). Em uso: `caixa` (caixa e laço, SVG redesenhado a partir de `brand/caixa/`); a `etiqueta` continua em `MARKS`. Para trocar, mude `LOGO_MARK` e os ícones de `public/` (ver `brand/README.md`).
- **Componentes visuais:** `Modal` aceita `variant="sheet"` (folha que sobe de baixo, com alça; mesma regra de saída); `BottomNav` é uma pílula escura flutuante; `WishRow` (em `WishCard.tsx`: card em linha das listas de desejos e de Minhas Reservas, nome e descrição em até 2 linhas, abre por `onOpen` no cliente ou `href` no servidor; reserva com faixa diagonal e laço via `GiftRibbon`, verde se é do visitante e terracota se é de outra pessoa, **só nas telas internas dos grupos**: nunca na lista do dono, no Perfil nem em Minhas Reservas), `GroupCard`/`GroupCardTop`, `BirthdayCard` e `SizeTags` ficam em `components/`.
- **Popups, uma única saída:** todo popup (`Modal`) fecha **somente pelo X** (ou Esc, que equivale ao X). **Nunca** adicione botão "Cancelar", "Fechar", "Ainda não" ou similar dentro do popup: botões do conteúdo só executam a ação (Salvar, Confirmar etc.). Depois de uma ação concluída (ex.: mensagem de suporte enviada) o popup continua aberto com o aviso, e o X fecha. Todo popup novo deve seguir esse padrão; exceção só quando pedida de forma específica na criação do popup (use `dismissible={false}` do `Modal` e registre a exceção aqui). Exceção atual: "Ganhou o presente?" (`ReceivedModal`), que fecha só pelo botão "Ainda não".
- **Confirmações:** ações destrutivas usam `ConfirmButton` (popup próprio, não `confirm()`, com X e um único botão de confirmar), que envia o `<form>` pai ao confirmar. `Modal` usa portal no `<body>`, aceita popups empilhados (Esc fecha só o de cima).
- **Voltar:** use sempre `components/PageBack.tsx` (link discreto com seta, sem fundo nem borda, com 44px de toque; rótulo = nome da tela de destino). Na lista de um membro (`groups/[id]/members/[userId]`), ele fica fixo abaixo do header durante a rolagem.
- **Retorno visual:** a navegação troca de tela imediatamente e mostra `components/PageLoading.tsx` (barra no topo, spinner e "Carregando…", mantendo header e barra inferior) enquanto a página carrega. Há um `loading.tsx` em `(app)/`, `(app)/groups/` e `(app)/groups/[id]/`, porque cada um só cobre a troca entre os filhos diretos da pasta: rota nova aninhada precisa do seu. `components/NavigationProgress.tsx` (no layout raiz) mostra a barra do clique até a URL mudar (ou após 15 s), inclusive nas telas públicas; só detecta cliques em `<a>`. Envios de formulário usam `SubmitButton`/`ConfirmButton`, que mostram "Aguarde…".
- **Transição entre telas:** o conteúdo do `main` entra em fade (`globals.css`, só opacidade), o spinner do `PageLoading` só aparece após 250 ms e o rótulo da aba ativa na barra inferior abre com animação.
- **Ajuda & Suporte (`/help`, só logado):** segue o design do Stitch. `components/HelpCenter.tsx` (cliente) tem busca (sem acentos), 4 tópicos que filtram e as perguntas frequentes (lista fixa no próprio arquivo; ao mudar uma regra do app, revise as respostas). O cartão "Ainda precisa de ajuda?" abre `components/SupportButton.tsx` (popup com assunto e mensagem) que chama `sendSupportMessage` (`lib/actions/support.ts`): assunto ≤100 e mensagem ≤2000, e-mail à equipe com `replyTo` do usuário, no máximo 5 mensagens por usuário em 15 min (`lib/rateLimit.ts`, chave `support:user:<id>`).
- **Perfil (`/profile`):** cartão com avatar (inicial do nome ou um emoji de `lib/avatars.ts` em `users.avatar_emoji`; fotos não são aceitas; o lápis abre "Escolher Avatar"), nome, e-mail, descrição e selo "Seu aniversário é em N dias" (até 7 dias); números de desejos / grupos / reservas (só informativos, não clicáveis); "Meus Tamanhos" em `SizeTags` com "Editar" (popup que fecha ao salvar: blusa, calça, calçado); "Minhas Reservas" em grade de 3 colunas com até 2 mini cards **sem faixa nem laço** ("Para Nome", levam à lista do dono) e um card "Ver todas" (`/profile/reservations`) sempre que houver reserva; consulta em `lib/myReservations.ts`, só `reservedBy = visitante`); seção "Conta" com "Editar Perfil" (nome/e-mail/data de nascimento/descrição), "Alterar Senha" (cada um em popup próprio, em `components/ProfileSections.tsx`) e "Ajuda & Suporte" (`/help`); por fim "Sair da conta". Não há seções de privacidade/notificações.
- **Lista de desejos (`/wishlist`):** cards em linha, a mesma estrutura da lista de outro membro (`WishRow`, sem reserva), com o ícone de link ao lado do título (só quando há link) e, no rodapé, o check "Recebi" e o lápis; tocar no card não faz nada: a edição abre somente pelo lápis. Botão fixo "+ Novo desejo" (com a lista vazia, "Adicionar o primeiro desejo" no meio da tela). Novo e editar em folha (`Modal variant="sheet"`: fecha no X/Esc, nunca no clique fora; o formulário só é montado ao abrir), com a prévia da imagem ao lado do "Endereço da Imagem"; "Remover da lista" na edição (só o nome é obrigatório, marcado com um "*" vermelho e maior, sem aviso em texto; nome ≤70, descrição ≤500, link ≤500; link sem protocolo recebe `https://`; imagem opcional **somente por URL** em `items.image_url`; o app não armazena nenhuma imagem, e URLs `data:` são ignoradas). Nos cards, nome e descrição ficam em até 2 linhas; o texto completo está na edição (própria lista) ou na folha de detalhe (lista de outro membro). Na própria lista, o botão redondo de check ("Recebi o presente", no rodapé do card) abre um popup de confirmação com confetes, no estilo do FichaFit (`components/ReceivedModal.tsx`; exceção à regra do X: sem X nem Esc, só fecha pelo "Ainda não", via `dismissible={false}` do `Modal`) e, ao confirmar, exclui o item (`deleteItem`, que também apaga a reserva sem revelá-la ao dono; não há histórico de presentes recebidos). A lista é **por usuário** e aparece em todos os grupos dele.
- **Reserva secreta:** outros membros reservam itens na página do membro (`MemberWishlist`: filtros Todos / Disponíveis com contagem; o que for reservado dentro de "Disponíveis" continua na tela até trocar de filtro, cards em linha (`WishRow`, em `WishCard.tsx`: imagem à esquerda, ícone que abre o link da loja (sem mostrar o endereço) na ponta direita da linha do título; rodapé com o estado da reserva à esquerda e a ação à direita; a foto de item reservado fica em preto e branco sob o véu; o detalhe abre só tocando no nome/descrição, e item já reservado (por você ou por outra pessoa) não abre; reservado por você em card cinza claro com um véu verde forte sobre a imagem, por outra pessoa em card cinza claro, véu vermelho sobre a imagem e sem botão) e folha de detalhe com texto selecionável e "Ver na loja · domínio"); o card reservado ganha faixa e laço, com o estado "Sua reserva" (no detalhe, "Reservado por você") ou "Reservado · Primeiro nome". No topo, avatar, descrição entre aspas, selo de aniversário (até 7 dias; o ano de nascimento nunca sai do servidor) e "Seu amigo secreto" só se a linha do próprio visitante no sorteio aponta para essa pessoa; tamanhos em `SizeTags`. O dono nunca vê reservas. Só quem reservou pode cancelar (o criador do grupo não tem poder sobre reservas alheias). Uma reserva vale para o item em todos os grupos (PK `itemId`). Na página de um membro, o nome de quem reservou só aparece se essa pessoa estiver no grupo da URL; senão o selo é só "Reservado", sem nome. **Com amigo secreto ativo no grupo da URL** (linha em `secret_santa`), toda reserva de outra pessoa mostra só "Reservado", mesmo de quem está no grupo; a própria reserva continua "Reservado por você". Quando quem reservou e o dono do item deixam de compartilhar qualquer grupo (sair, remoção, `deleteGroup`), a reserva é apagada por `pruneOrphanReservations` (`lib/access.ts`, usada no `db.batch` das actions de grupo). Reservar anima a faixa e o laço, e cancelar faz a animação inversa (`unwrapping` no `WishCard`). Reservar e cancelar são otimistas (`useOptimistic` em `components/MemberWishlist.tsx`, que é cliente: a página só passa a ele campos visíveis ao visitante, já com o selo calculado no servidor, nunca o nome de quem reservou fora do grupo).
- **Minhas Reservas (`/profile/reservations`):** lista tudo o que o visitante reservou (`reservationsOf`, só `reservations.reservedBy = usuário`), em `WishRow` (a mesma linha das listas) **sem faixa nem laço**, ordenados por dono do item, com selo "Para X", ícone do link da loja e "Cancelar" (aqui com confirmação via `ConfirmButton`; na lista do membro cancela direto). O nome/descrição leva à lista do dono (um grupo em comum) já rolada até o item (`#item-<id>`, `scroll-mt` em `WishRow`).
- **Aparência do card de grupo:** só o criador escolhe a cor (16 opções) ou uma imagem pronta (10, em `public/covers/*.svg`), e todos os membros veem; o padrão é terracota. Fica em `groups.appearance` (`cor:<id>` ou `capa:<id>`; null = padrão), gravado por `setGroupAppearance` (`requireOwner`; valida contra as listas de `lib/appearance.ts`). `cardBackground` ignora o que não reconhece.
- **Grupos:** máximo de `MAX_GROUPS = 3` por usuário (definido em `db/schema.ts`). Código de convite com estrutura fixa de 3 letras e 4 números (`ABC-1234`, `lib/inviteCode.ts`): as letras vêm do sobrenome no nome do grupo; na entrada, o campo converte para maiúsculas e coloca o `-` depois de 3 caracteres. Códigos antigos (mais de 3 letras) não cabem no campo: o criador precisa usar "Gerar outro código".
  - Tela Grupos: "Olá, Nome" e um `GroupCard` por grupo, com selo ("Amigo secreto sorteado"; senão o aniversário mais próximo de outro membro em até 7 dias), avatares, botão de paleta (`GroupAppearanceButton`, só para o criador) e os números membros / para reservar / reservas suas (`lib/groupStats.ts`: só itens de **outros** membros; o sorteio é consultado só quanto à existência).
  - Criador: vê o código, copia, compartilha e gera outro (folha `InviteCodeButton`, botão redondo "Convidar" ao lado do amigo secreto), remove membros ("Gerenciar" em `MembersSection`, com confirmação), deleta o grupo, realiza/encerra o amigo secreto. Não pode sair (deve deletar).
  - Membro: pode sair a qualquer momento; clica em um membro para ver a lista de desejos dele.
- **Lembrete de aniversário:** no topo do grupo (`BirthdayCard`), um card horizontal por membro (menos o próprio visitante) a partir de 7 dias antes, com contagem regressiva, "Hoje!" no dia e "Ver lista". Cálculo em `lib/birthday.ts`, no fuso `America/Sao_Paulo`; 29/02 vira 01/03 em ano comum. Outros membros nunca veem o ano de nascimento.
- **Amigo secreto:** o criador sorteia na página do grupo (`SecretSantaForm`: folha com "Sortear"; depois do sorteio, o botão de presente abre `SecretSantaReveal`: popup central com título "Seu amigo secreto é...", um presente que treme e abre revelando o nome (classes `reveal-*` em `globals.css`), confete, selo "Guarde segredo"; sem avatar; com "Ver a lista de X" e fechamento pelo X; o criador também encerra por ali); o sorteio exige pelo menos 3 membros (`MIN_DRAW` em `lib/secretSanta.ts`). Cada membro vê apenas quem tirou. Entrada de novo membro, remoção ou saída de membro **apagam o sorteio do grupo** (precisa ser refeito).

## Modelo de Dados (`src/db/schema.ts`)
IDs são `crypto.randomUUID()` (text); datas são `integer` modo `timestamp`.
- `users` — id, name, email (unique), passwordHash (bcrypt), sessionVersion (inteiro, padrão 0; sobe ao trocar senha/e-mail), shirtSize, pantsSize, shoeSize, notes (exibida como "Descrição" em Editar Perfil), birthDate (texto "AAAA-MM-DD", opcional: data de calendário, sem fuso), avatarEmoji, createdAt
- `groups` — id, name, inviteCode (unique), ownerId → users, appearance (opcional), createdAt
- `group_members` — PK (groupId, userId), joinedAt; cascade em groups/users
- `items` — id, userId → users (cascade), name, description, url, imageUrl, createdAt
- `reservations` — PK itemId (uma reserva por item), reservedBy → users, createdAt
- `password_resets` — PK tokenHash (SHA-256), userId → users (cascade), expiresAt
- `email_changes` — PK tokenHash (SHA-256), userId → users (cascade), newEmail, expiresAt (troca de e-mail pendente de confirmação)
- `login_attempts` — PK key (`login:email:<e-mail>`, `login:ip:<ip>`, `password:user:<id>`, `support:user:<id>`), count, resetAt (falhas na janela de 15 min; as vencidas são apagadas a cada nova falha; ver `lib/rateLimit.ts`)
- `secret_santa` — PK (groupId, giverId), receiverId, createdAt

## Estrutura
```
src/
├── db/
│   ├── index.ts           cliente LibSQL + drizzle
│   └── schema.ts          tabelas e MAX_GROUPS
├── lib/
│   ├── rateLimit.ts       isBlocked/recordFailure/clearFailures (limite de tentativas, server-only)
│   ├── jwt.ts             signToken/verifyToken (leva a versão da sessão `sv`), COOKIE_NAME (gifty_session), SESSION_SECONDS
│   ├── auth.ts            createSession/destroySession, getCurrentUser (cache), requireUser (server-only; sem sessão vai para /session-expired)
│   ├── access.ts          groupIdsOf, sharedGroupIds, sharesGroup (server-only)
│   ├── resetToken.ts      newResetToken/hashToken (redefinição de senha; testado em resetToken.test.ts)
│   ├── passwordReset.ts   findValidReset: token de redefinição ainda válido (server-only; testado em passwordReset.test.ts)
│   ├── mail.ts            sendMail (SMTP via nodemailer) e appUrl
│   ├── emailLayout.ts     estrutura HTML comum dos e-mails (logo, cartão, botão, rodapé)
│   ├── emailChange.ts     findValidEmailChange: troca de e-mail ainda válida (server-only)
│   ├── confirmEmailEmail.ts  e-mail de confirmação da troca de e-mail (testado em confirmEmailEmail.test.ts)
│   ├── resetPasswordEmail.ts  e-mail de redefinição de senha (HTML com tabelas e estilos inline, versão texto; testado em resetPasswordEmail.test.ts)
│   ├── url.ts             storeDomain: domínio da loja para exibir (testado em url.test.ts)
│   ├── groupStats.ts      números dos cards de Grupos, só com itens de outros membros (server-only; testado)
│   ├── myReservations.ts  reservationsOf: reservas do próprio visitante, com um grupo em comum com cada dono (server-only)
│   ├── validation.ts      EMAIL_RE, PASSWORD_RULES, passwordValid (usado no cliente e servidor)
│   ├── birthday.ts        validação da data de nascimento, dias até o aniversário e birthdayLabel ("23 de dez") (testado em birthday.test.ts)
│   ├── appearance.ts      cores e imagens dos cards de grupo, validação (testado em appearance.test.ts)
│   ├── inviteCode.ts      makeCode e formatCode do código de convite (testado em inviteCode.test.ts)
│   ├── secretSanta.ts     drawSecretSanta: embaralhamento Fisher-Yates + ciclo único
│   ├── secretSanta.test.ts testes do sorteio
│   └── actions/           Server Actions ("use server"): auth, profile, groups, wishlist, support
├── proxy.ts               (antigo middleware) protege /groups, /wishlist, /profile, /help; redireciona /login e /register se logado; /forgot-password, /reset-password e /confirm-email são públicas
├── components/            formulários, Logo, AuthShell, Nav, Modal, MemberWishlist, WishCard, SecretSantaForm, ConfirmButton etc.
└── app/
    ├── page.tsx, login/, register/, forgot-password/, reset-password/, confirm-email/ (públicas)
    ├── session-expired/route.ts  apaga o cookie de uma sessão inválida e manda para /login (testado em route.test.ts)
    └── (app)/             layout autenticado: groups, groups/[id], groups/[id]/members/[userId], wishlist, profile, help
```

## Regras Críticas de Segurança e Privacidade
1. **Sigilo da reserva no servidor:** `/wishlist` (lista do próprio usuário) **nunca** consulta `reservations`. `groups/[id]/members/[userId]` redireciona para `/wishlist` se o alvo for o próprio visitante. Não adicione joins com `reservations` em telas do dono.
2. **Sigilo do amigo secreto:** telas só consultam a linha com `giverId = usuário logado`. Nunca exponha pares de outros membros (inclusive ao criador).
3. **Autorização sempre no servidor:** toda Server Action chama `requireUser()`; ações de criador usam `requireOwner(groupId)`; filtros de escrita incluem `userId` do dono (ex.: `updateItem`, `deleteItem`). Reservar exige `sharesGroup` e proíbe reservar item próprio. Páginas de grupo/membro verificam a participação do visitante (e do alvo) no grupo da URL.
4. **Senhas:** só existem como hash bcrypt; nunca registre senhas ou tokens de reset em texto claro (no banco só o SHA-256 do token).
5. **Login:** `bcrypt.compare` roda sempre (hash falso se o e-mail não existe) para evitar enumeração por tempo; mensagem de erro genérica. Rate limit em `lib/rateLimit.ts` (tabela `login_attempts`): 5 falhas por e-mail e 20 por IP em 15 min bloqueiam com "Muitas tentativas" (vale também para e-mails inexistentes, sem revelar contas); a senha atual em `updateAccount`/`changePassword` tem limite de 5 por usuário. Sucesso zera o contador do e-mail.
6. **Cookie:** httpOnly, `sameSite: lax`, `secure` em produção.
7. **Hash fora de `getCurrentUser`:** ele não devolve `passwordHash`; use `passwordHashOf(userId)` só onde confere a senha. Selects de outros usuários (ex.: página de membro) listam só as colunas exibidas, nunca `select()` da tabela inteira. Componentes de cliente só recebem campos que o visitante pode ver.
8. **Sessão inválida com JWT assinado:** o proxy só confere a assinatura e manda quem tem token de `/login` para `/groups`; `getCurrentUser` também confere usuário e `session_version`. Por isso `requireUser` nunca redireciona direto para `/login`: vai para `/session-expired` (route handler fora do matcher do proxy), que apaga o cookie se a sessão não vale e manda para `/login` (sessão válida volta para `/groups` sem ser derrubada). Sem isso, trocar/redefinir a senha, confirmar troca de e-mail ou apagar o usuário prende os outros aparelhos num laço `/login` ↔ `/groups`.
9. `lib/auth.ts` e `lib/access.ts` usam `server-only`; `jwt.ts` não, pois é usado no `proxy.ts`.

## Convenções de Código
- Sem emojis em textos da interface; a única exceção são os emojis do avatar (`lib/avatars.ts`).
- Textos de UI, mensagens de erro e comentários em **português**.
- Server Actions de formulário com estado seguem `(_: FormState, formData) => Promise<FormState>` (`FormState = { error?: string } | undefined`) e são usadas com `useActionState`; `cookies()`, `params` e `searchParams` são assíncronos. O React 19 limpa o formulário após cada envio: campos que devem sobreviver a um erro precisam ser controlados; ações de botão recebem ids via `.bind(null, id)`.
- Operações multi-tabela usam `db.batch([...])`. Não confie em FK/cascade: o código apaga dependentes explicitamente (ex.: `deleteItem` apaga a reserva, `deleteGroup` apaga sorteio e membros).
- Após mutações, chame `revalidatePath`.
- Consultas Drizzle diretamente nas páginas (Server Components) e nas actions; não há camada de repositório.
- Estilo com Tailwind e classes utilitárias próprias em `globals.css` (`card`, `input`, `field`, `btn`, `btn-secondary`, `btn-destructive`, `badge`, `chip`, `alert-error`); use os tokens (`surface`, `ink`, `primary`, `secondary`, `highlight`, `outline`, `error`, `text-title-md` etc.), não cores soltas. Ícones são SVG em `components/Icons.tsx`; áreas de toque com no mínimo 44px. Componentes cliente são só os que precisam de interatividade (`"use client"`).
- Testes ficam ao lado do código (`*.test.ts`) e cobrem a lógica de servidor (`lib/`, actions, acesso, proxy). `src/test/setup.ts` cria um banco `file:` temporário por arquivo (nunca o do `.env`) e simula as APIs do Next; helpers em `src/test/db.ts`. A interface (`.tsx`) não entra na cobertura (`vitest.config.ts` e `sonar.coverage.exclusions`).

## Qualidade e Segurança (CI)
- `.github/workflows/sonar.yml` — push na `main` e PRs: tipos, testes com cobertura e SonarQube Cloud (`sonar-project.properties`; organização `caiogodoyy`, projeto `caiogodoyy_gifty`). Exige o segredo `SONAR_TOKEN` no GitHub e "Automatic Analysis" desativada no Sonar.
- `.github/workflows/codeql.yml` — CodeQL (código e workflows) em push, PRs e semanalmente.
- `.github/dependabot.yml` — atualizações semanais de npm (sem major) e GitHub Actions.
- CodeQL e Sonar são gratuitos enquanto o repositório for público (o Sonar tem limite de linhas em projetos privados).

## Deploy
Vercel + Turso: cadastrar as variáveis de ambiente na Vercel, rodar `npm run db:push` (também a cada tabela ou coluna nova, como `email_changes`, `login_attempts` e `users.session_version`) localmente apontando para o banco Turso e fazer o deploy. `next.config.mjs` marca `@libsql/client` e `bcryptjs` como `serverExternalPackages`.
