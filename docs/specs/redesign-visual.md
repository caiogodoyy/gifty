# Spec: redesign visual do Gifty

- **Branch:** `feat/redesign-visual` (a partir de `main` em `2578584`)
- **Referência visual:** protótipo em `prototipo/index.html` + `prototipo/capas.js` (servir com `python3 -m http.server 3124 --directory prototipo` e abrir em formato de celular)
- **Status:** aprovada em 21/12/2026 (revisão 3)

## 1. Objetivo

Levar para o app o visual aprovado no protótipo: cards em grade, reserva "embrulhada" com laço, popups
que sobem de baixo, botões fixos no canto e aparência personalizável dos cards de grupo.
A identidade continua (Inter, paleta e tokens do `tailwind.config.ts`).

**Sem mudanças no banco de dados.** Tudo sai das tabelas atuais; a única preferência nova
(aparência dos cards de grupo) fica num cookie do aparelho.

Fora do escopo: capas de fundo nas telas, capa de perfil, preço/prioridade nos desejos, data do amigo secreto,
notificações, modo escuro.

## 2. Estado atual do código (verificado em 21/12/2026)

- `main` igual a `origin/main`; tipos passam; 126 testes em 17 arquivos passam; `npm audit` sem vulnerabilidades em produção.
- Telas afetadas: `groups/page.tsx`, `groups/[id]/page.tsx`, `groups/[id]/members/[userId]/page.tsx`, `wishlist/page.tsx`, `profile/page.tsx`.
- Componentes afetados: `Nav.tsx` (barra inferior; `FloatingBar` e `FloatingButton` **continuam** e passam a ser usados nos botões fixos), `Modal.tsx`, `GroupForms.tsx`, `WishlistEditor.tsx`, `MemberItem.tsx`, `ItemThumb.tsx`, `SecretSantaForm.tsx`, `InviteCodeButton.tsx`, `BirthdayReminder.tsx`, `ReceivedModal.tsx`, `ProfileSections.tsx`, `SizeChips.tsx`.
- `drawSecretSantaAction` aceita grupo com 1 ou 2 membros; o novo fluxo exige pelo menos 3.

## 3. Decisões (aprovadas)

| # | Decisão | Proposta |
|---|---|---|
| D1 | Onde guardar a aparência do card de grupo | Cookie `gifty-aparencia` (1 ano), gravado por uma Server Action que valida os valores; lido no servidor para a página já vir certa. Vale só naquele aparelho. |
| D2 | Selo de amigo secreto no card do grupo | Sem data no banco: **"Amigo secreto sorteado"** quando houver sorteio; senão o aniversário mais próximo em até 7 dias ("Aniversário do Bruno em 5 dias"); senão sem selo. |
| D3 | Números nos cards de Grupos ("para reservar", "reservas suas") | Contam só itens de **outros** membros, nunca os do visitante (regra 1 do `CLAUDE.md`). |
| D4 | Protótipo no repositório | **Aprovado com ajuste:** `prototipo/` não é commitado; fica só local, como guia do desenvolvimento, e é apagado antes de abrir o PR. |

## 4. Aparência dos cards de grupo (cookie)

- **Padrão:** terracota (`#bf6244`) em todos os grupos, para todos.
- **Escolha pessoal:** 16 cores (terracota, laranja, mostarda, canela, vermelho, rosa, ameixa, roxo, azul, turquesa, verde, pinheiro, oliva, cinza, café, noite) ou 10 imagens prontas (listras, bolinhas, natal, aniversário, xadrez, noite estrelada, balões, folhagens, corações, papel kraft). Não há envio de foto.
- `src/lib/appearance.ts` (novo, sem `server-only`): listas fixas `CARD_COLORS` e `CARD_COVERS`, `parseAppearance(cookie)` (ignora JSON inválido, ids fora da lista e mais de 20 entradas) e `cardBackground(value)`.
- Imagens em `public/covers/<id>.svg`, geradas a partir de `prototipo/capas.js`.
- Server Action `setGroupAppearance(groupId, value | null)`: `requireUser()`, exige que o visitante seja membro do grupo, valida o valor contra as listas e regrava o cookie (`sameSite: lax`, `secure` em produção, sem `httpOnly` porque não é segredo). `null` volta ao padrão.
- **Folha "Personalizar [grupo]":** prévia do card fixa no topo, que muda na hora a cada toque; grade de cores (8 por linha); grade de imagens (2 por linha); "Voltar para a cor padrão" quando houver escolha. Texto: "Prévia do card. Só você vê, neste aparelho; os outros membros continuam vendo a cor padrão."

## 5. Mudanças de servidor

- `drawSecretSantaAction`: exige **pelo menos 3 membros** ("O sorteio precisa de pelo menos 3 pessoas.").
- `setGroupAppearance` (seção 4).
- Consultas novas nas páginas (sem camada de repositório):
  - **Grupos:** por grupo, "para reservar" (itens de outros membros sem reserva) e "reservas suas" (itens de outros membros reservados pelo visitante). A consulta exclui `items.userId = visitante`.
  - **Grupos (selo):** existência de linha em `secret_santa` do grupo e aniversários dos membros (menos o visitante), usando `lib/birthday.ts`.
  - **Perfil:** as reservas do visitante (`reservations.reservedBy = visitante`), como já faz `/profile/reservations`, e as contagens de desejos e grupos.

## 6. Componentes compartilhados

- **`Modal` variante `sheet`:** sobe de baixo, com alça, cantos de cima arredondados e rolagem própria. Fecha **só pelo X ou Esc**; tocar no fundo não fecha (regra "uma única saída").
- **`BottomNav`:** pílula escura flutuante; a aba ativa ganha fundo terracota com rótulo, as outras ficam só com ícone (`aria-label`).
- **`FloatingBar` / `FloatingButton`:** botões fixos no canto inferior direito, acima da barra, parados durante a rolagem; a página ganha espaço extra no fim para nada ficar escondido.
- **`WishCard`:**
  - A imagem fica numa "bandeja" dentro do card branco (margem, cantos arredondados, borda fina `#ebe5dc`).
  - Sem foto, mostra o **ícone padrão de hoje** (presente cinza em fundo claro).
  - Nome e descrição têm no máximo 2 linhas.
  - Quando reservado: **faixa diagonal** no canto superior direito com **laço desenhado** (duas alças com dobra, nó e pontas), em verde se a reserva é do visitante e terracota se é de outra pessoa. A faixa entra deslizando e o laço surge, só na hora de reservar. Sem papel listrado.
  - O selo da reserva segue as regras de hoje ("Reservado por você", "Reservado · Nome" ou "Reservado").
- **`BirthdayCard`:** card horizontal com fundo de confete, avatar com contorno dourado e chapéu de festa, "EM N DIAS", "AMANHÃ" ou "HOJE!", "Nome faz aniversário", a data por extenso e "Ver lista". Vários ficam empilhados.
- **`SizeTags`:** etiquetas Blusa, Calça e Calçado (rótulo pequeno e valor grande).
- **`GroupCard`:** parte colorida (cor ou imagem da seção 4) com o selo, o nome, "Criado por …", os avatares (máximo 4 e depois "+N") e o botão de paleta; embaixo, a faixa membros, para reservar e reservas suas.
- Toda animação tem a versão parada em `prefers-reduced-motion`.

## 7. Telas

O header com logo e avatar continua em todas as telas. Não há capas de fundo nas telas.

### 7.1 Grupos (`/groups`)
- "Olá, Nome" e o título **Seus Grupos**, sem indicador de limite.
- Um `GroupCard` por grupo; tocar abre o grupo e a paleta abre "Personalizar".
- Botões fixos: **Entrar em grupo** e **+ Criar grupo**. No limite (`MAX_GROUPS`) os dois somem e aparece o aviso "Você já participa de 3 grupos. Saia de um para entrar em outro."
- Sem grupos: ilustração, texto curto e os botões fixos.
- **Criar grupo** (folha): só o campo nome. **Entrar em grupo** (folha): campo grande de código com hífen automático (`formatCode`) e o aviso de que o sorteio é refeito.

### 7.2 Página do grupo (`/groups/[id]`)
- `PageBack` "Grupos"; nome do grupo e "N membros · criado por …".
- Ao lado do nome, só dois botões redondos:
  - **Convidar**, só para o criador. Abre uma folha com o código grande, **Copiar**, **Compartilhar** (`navigator.share`, ou copiar quando não houver), **Gerar outro código** e o aviso sobre o sorteio.
  - **Amigo secreto** (ícone de presente):
    - **com sorteio:** tem um ponto de destaque e abre um **popup central** com confetes caindo: "Amigo secreto · Grupo", avatar, "Você tirou", o nome, "Guarde segredo", **Ver a lista de Nome** e, para o criador, "Encerrar sorteio" (com confirmação). Fecha pelo X. Substitui o popup atual do `SecretSantaForm`, sem caixa para abrir;
    - **sem sorteio, para o criador:** folha com a explicação e **Sortear**, desativado com menos de 3 pessoas;
    - **sem sorteio, para o membro:** o botão não aparece.
- Aniversários da semana em `BirthdayCard` empilhados.
- **Membros (N)** em grade de 2: avatar, nome ("Você" para o visitante), "Criador" e "N desejos". Sem aniversário, miniaturas nem barras.
- **Gerenciar** (criador): mostra o botão de remover em cada membro, com confirmação.
- No fim da página: **Deletar grupo** (criador) ou **Sair do grupo** (membro), com confirmação. Sem menu ⋯.

### 7.3 Lista do membro (`/groups/[id]/members/[userId]`)
- `PageBack` com o nome do grupo; avatar grande centralizado, nome e descrição (`notes`) entre aspas.
- Selos: "Aniversário em N dias · 26 dez" (até 7 dias) e **"Seu amigo secreto"**. Este só aparece quando a linha do visitante no sorteio aponta para essa pessoa (regra 2).
- `SizeTags`; "Desejos · N no total"; filtro **Todos / Disponíveis / Meus** com contagem e mensagem própria quando vazio.
- Grade de `WishCard`:
  - **disponível:** "Reservar";
  - **meu:** contorno verde e "Cancelar reserva";
  - **de outra pessoa:** card apagado e "Já tem dono".
  - Ícone de loja no canto superior esquerdo quando há link.
- **Detalhe do desejo** (folha): imagem grande, "Desejo de Nome", nome e descrição selecionáveis, botão da loja com o domínio, e Reservar ou Cancelar. Reservar fecha a folha e anima a faixa e o laço.
- Reservar e cancelar continuam otimistas, e o componente cliente recebe só os campos visíveis ao visitante.

### 7.4 Minha Lista (`/wishlist`)
- Título e "N desejos"; aviso verde no formato atual (olho riscado, "Seus grupos veem esta lista. Reservas continuam secretas para você."); chips de tamanho.
- Grade de cards. Cada card tem:
  - o check de "recebi" em contorno no canto;
  - o domínio da loja **só quando há link**;
  - o lápis;
  - e abre a edição quando tocado.
- Botão fixo **+ Novo desejo**. Com a lista vazia ele some e fica a ilustração com "Adicionar o primeiro desejo".
- **Não consulta `reservations`** (regra 1).
- **Novo e Editar desejo** (folha):
  - no topo, aviso em destaque "Só o nome do produto é obrigatório. O resto é opcional.";
  - prévia da imagem ao lado do campo **Endereço da imagem**, sem legenda;
  - depois Nome do produto (com `*` em destaque), Descrição e Link da loja;
  - "Remover da lista" na edição;
  - limites e validação iguais aos de hoje (`useRequiredFields`, `useHasChanges`).
- **Ganhou o presente?:** visual com caixa e confete. Continua a exceção, fechando só por "Ainda não".

### 7.5 Perfil (`/profile`)
- Título **Meu Perfil**. No card branco:
  - avatar grande com lápis (abre `AvatarPicker`);
  - nome, e-mail e descrição;
  - selo "Seu aniversário é em N dias" quando faltar 7 dias ou menos.
- Números tocáveis: desejos (leva a `/wishlist`), grupos (leva a `/groups`), reservas (leva a `/profile/reservations`).
- **Meus Tamanhos** em `SizeTags`, com "Editar" (o popup de hoje).
- **Minhas Reservas:** fileira deslizante de mini cards **sem faixa nem laço** (o laço fica só nas telas internas dos grupos), "Para Nome", levando à lista da pessoa. Sem a legenda "Só você vê". Vazio: texto de ajuda.
- **Conta:** **Editar Perfil**, **Alterar Senha** (sai de dentro de Editar Perfil e vira item próprio) e **Ajuda & Suporte**; depois **Sair da conta**.

## 8. O que não muda

Banco de dados e `db:push`; regras de sigilo e autorização; limites de campos; rate limits; `useRequiredFields`; `useHasChanges`; `ConfirmButton`; `PageBack`; loading e `NavigationProgress`; telas públicas; Ajuda; `/profile/reservations`.

## 9. Testes

- `appearance.test.ts`: `parseAppearance` com cookie vazio, JSON inválido, id fora da lista e excesso de entradas; `cardBackground` para cor, imagem e padrão.
- `groups.test.ts`:
  - sorteio recusado com 2 membros e aceito com 3;
  - `setGroupAppearance` aceita membro e valor válido, recusa quem não é membro, recusa valor fora da lista, e `null` limpa a escolha.
- Teste de sigilo: as contagens de Grupos nunca incluem itens do próprio visitante.
- Verificação manual no navegador, em formato iPhone, de cada tela da seção 7.

## 10. Entregas (um commit por fase nesta branch, um PR ao final)

1. **Base:** `appearance.ts` e as SVGs, `setGroupAppearance`, sorteio com mínimo de 3, testes.
2. **Componentes compartilhados:** variante `sheet` do `Modal`, `BottomNav` nova, `WishCard`, `GroupCard`, `BirthdayCard`, `SizeTags`.
3. **Grupos e página do grupo:** personalizar, criar, entrar, convite, popup do amigo secreto, gerenciar, deletar e sair.
4. **Lista do membro:** filtros e detalhe do desejo.
5. **Minha Lista:** cards, botão fixo, folha de novo e editar, "Ganhou o presente?".
6. **Perfil.**
7. **Limpeza:** remover componentes sem uso, atualizar `CLAUDE.md` (UI, popups, cookie de aparência) e as respostas da Ajuda, apagar `prototipo/` antes de abrir o PR (D4).

Depois de cada fase: `npm run lint`, `npm test` e conferência no navegador.
