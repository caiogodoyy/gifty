"use client";

import { useState } from "react";
import { ChevronDown, GiftIcon, PartyIcon, RulerIcon, SearchIcon, UsersIcon } from "./Icons";

type Topic = "grupos" | "desejos" | "amigo-secreto" | "conta";

const TOPICS: { id: Topic; label: string; Icon: typeof UsersIcon; tone: string }[] = [
  { id: "grupos", label: "Grupos & Convites", Icon: UsersIcon, tone: "bg-primary-container text-primary-on" },
  { id: "desejos", label: "Lista & Reservas", Icon: GiftIcon, tone: "bg-secondary-container text-secondary-on" },
  { id: "amigo-secreto", label: "Amigo Secreto", Icon: PartyIcon, tone: "border border-outline bg-highlight text-primary" },
  { id: "conta", label: "Conta & Medidas", Icon: RulerIcon, tone: "bg-surface-high text-ink" },
];

const FAQ: { topic: Topic; q: string; a: string }[] = [
  // Grupos & Convites
  { topic: "grupos", q: "Como crio um grupo?", a: "Na tela Grupos, toque em + Criar grupo e dê um nome. Você vira o criador do grupo e ganha um código de convite no formato ABC-1234, com as letras tiradas do sobrenome do nome do grupo." },
  { topic: "grupos", q: "Como convido pessoas para o grupo?", a: "Só o criador vê o código. Dentro do grupo, ele toca em Convidar, o botão redondo ao lado do nome do grupo, e copia ou compartilha o código com a família e os amigos. Quem recebe usa Entrar em grupo, na tela Grupos." },
  { topic: "grupos", q: "Como entro em um grupo?", a: "Na tela Grupos, toque em Entrar em grupo e digite o código que recebeu. O campo coloca as letras em maiúsculas e o hífen sozinho." },
  { topic: "grupos", q: "O código de convite não funciona. E agora?", a: "Confira as letras e os números. Se o criador gerou um novo código, o anterior deixa de valer. Códigos antigos, com mais de 3 letras, não cabem no campo: peça ao criador para tocar em Gerar outro código e enviar o novo." },
  { topic: "grupos", q: "Quantos grupos posso participar?", a: "Até 3 ao mesmo tempo. Ao chegar no limite, os botões de criar e entrar somem da tela Grupos; saia de um grupo para participar de outro. Sua lista de desejos é uma só e aparece automaticamente em todos os seus grupos." },
  { topic: "grupos", q: "Como mudo a cor ou a imagem do card de um grupo?", a: "Só o criador do grupo pode mudar: em Grupos, ele toca no botão de paleta no canto do card e escolhe uma cor ou uma imagem. Todos os membros veem a mesma escolha." },
  { topic: "grupos", q: "O que são os números no card do grupo?", a: "Quantos membros o grupo tem, quantos desejos dos outros membros ainda estão livres para reservar e quantos você já reservou ali. Os seus próprios desejos nunca entram nessa conta." },
  { topic: "grupos", q: "O que o criador do grupo pode fazer?", a: "Ver, compartilhar e trocar o código de convite, remover membros, deletar o grupo e fazer ou encerrar o amigo secreto. O criador não pode sair do grupo (para isso, precisa deletá-lo) e não tem poder nenhum sobre as reservas dos outros." },
  { topic: "grupos", q: "Como saio de um grupo?", a: "Abra o grupo e toque em Sair do grupo, no fim da página. Ao sair, o amigo secreto daquele grupo é apagado e as reservas que você fez para pessoas com quem não divide mais nenhum grupo são canceladas." },
  { topic: "grupos", q: "Como funciona o lembrete de aniversário?", a: "No topo do grupo aparece um cartão para cada membro que faz aniversário nos próximos 7 dias, com a contagem regressiva e um atalho para a lista dele. Só o dia e o mês são usados: ninguém vê o ano de nascimento dos outros." },

  // Lista & Reservas
  { topic: "desejos", q: "Como adiciono um desejo?", a: "Em Minha Lista, toque em + Novo desejo. Só o nome é obrigatório; descrição, valor estimado, link da loja e imagem são opcionais. O valor ajuda quem presenteia a saber se está comprando caro ou barato. A imagem é sempre um link: o Gifty não guarda fotos." },
  { topic: "desejos", q: "Como edito ou removo um desejo?", a: "Em Minha Lista, toque no lápis do card. Na folha que abre você altera os dados ou escolhe Remover da lista." },
  { topic: "desejos", q: "Quem vê a minha lista?", a: "Os membros de todos os grupos em que você está, e só eles. A lista é uma só: o que você adiciona aparece em todos os seus grupos." },
  { topic: "desejos", q: "Como reservo um presente?", a: "Na tela do grupo, toque no membro para abrir a lista dele e toque em Reservar no item. O presente ganha uma faixa com laço, e o filtro Disponíveis ajuda a achar o que falta. Cada item só pode ser reservado por uma pessoa, em qualquer grupo, e você não pode reservar itens da sua própria lista." },
  { topic: "desejos", q: "Onde vejo tudo o que reservei?", a: "Em Perfil, na seção Minhas Reservas, toque em Ver todas. Os presentes aparecem ordenados por pessoa, com o selo Para e o nome de quem vai ganhar. Toque no nome do presente para abrir a lista dela já no item; o ícone de link, quando houver, abre a loja. No Perfil aparecem até duas reservas e o cartão Ver todas." },
  { topic: "desejos", q: "Posso cancelar uma reserva pela tela Minhas Reservas?", a: "Sim. Toque em Cancelar reserva no cartão e confirme no aviso. O item volta a ficar disponível para os outros membros. Itens que o dono removeu ou marcou como recebido saem sozinhos dessa tela." },
  { topic: "desejos", q: "A pessoa vê quem reservou o presente?", a: "Não. Minha Lista nunca mostra nada sobre reservas: nem o que foi reservado, nem por quem. Só os outros membros do grupo veem que o item já tem reserva, para ninguém comprar o mesmo presente." },
  { topic: "desejos", q: "Posso cancelar uma reserva?", a: "Sim, mas só quem reservou. Na lista do membro ou em Perfil > Minhas Reservas, toque em Cancelar reserva no item. Nem o criador do grupo consegue cancelar a reserva de outra pessoa." },
  { topic: "desejos", q: "Por que um item aparece só como Reservado, sem nome?", a: "Porque quem reservou não está neste grupo (a pessoa divide outro grupo com o dono da lista) ou porque o grupo tem amigo secreto sorteado. Nesses casos, por privacidade, o nome de quem reservou não aparece." },
  { topic: "desejos", q: "Minha reserva sumiu. O que aconteceu?", a: "Isso acontece quando o dono do item o remove ou marca como recebido, ou quando você e o dono deixam de dividir qualquer grupo (por saída, remoção ou grupo deletado). Nesse caso, a reserva é cancelada." },
  { topic: "desejos", q: "Ganhei um presente. O que faço na minha lista?", a: "Em Minha Lista, toque no botão de check do item e confirme que recebeu. O item sai da lista e a reserva, se existia, é apagada sem que você veja quem era. Não há histórico de presentes recebidos." },

  // Amigo Secreto
  { topic: "amigo-secreto", q: "Como funciona o amigo secreto?", a: "O criador do grupo toca no botão de presente, ao lado do nome do grupo, e em Sortear. Depois, cada membro toca no mesmo botão e vê apenas quem tirou, com um atalho para a lista da pessoa. Todo mundo presenteia uma pessoa e é presenteado por outra. O sorteio precisa de pelo menos 3 pessoas no grupo." },
  { topic: "amigo-secreto", q: "Quem vê os pares do sorteio?", a: "Ninguém vê os pares dos outros, nem mesmo o criador do grupo. Cada pessoa vê somente a própria pessoa sorteada." },
  { topic: "amigo-secreto", q: "O sorteio do meu grupo sumiu. Por quê?", a: "Quando alguém entra, sai ou é removido do grupo, o sorteio é apagado, porque os pares deixam de valer. O criador precisa sortear de novo." },
  { topic: "amigo-secreto", q: "Como refaço ou encerro o sorteio?", a: "Só o criador pode. Para refazer, ele sorteia de novo no mesmo botão, e os pares anteriores são substituídos. Para encerrar, ele toca em Encerrar sorteio e os pares deixam de aparecer para todos." },

  // Conta & Medidas
  { topic: "conta", q: "Para que servem as medidas no perfil?", a: "Seus tamanhos de blusa, calça e calçado, e a descrição, ficam visíveis para quem for te presentear, evitando trocas e ajudando na escolha certa. São opcionais: os tamanhos você muda em Editar, ao lado de Meus Tamanhos, e a descrição em Editar Perfil." },
  { topic: "conta", q: "Por que pedem a minha data de nascimento?", a: "Para avisar o seu grupo quando o seu aniversário estiver perto. Os outros membros veem só o dia e o mês, nunca o ano." },
  { topic: "conta", q: "Como mudo meu nome, avatar, descrição ou data de nascimento?", a: "Em Perfil, toque em Editar Perfil, na seção Conta. Para trocar o avatar, toque no lápis sobre a imagem no topo do Perfil e escolha um emoji (fotos não são aceitas)." },
  { topic: "conta", q: "Como troco meu e-mail?", a: "Em Editar Perfil, informe o novo e-mail e a sua senha atual. Enviamos um link de confirmação ao endereço novo, válido por 60 minutos, e o e-mail só muda depois que você clicar nele. Aí você entra de novo com o e-mail novo." },
  { topic: "conta", q: "Como altero a minha senha?", a: "Em Perfil, na seção Conta, toque em Alterar Senha e informe a senha atual e a nova. A senha precisa ter 8 ou mais caracteres, com letras, números e ao menos uma letra maiúscula. Ao trocar, os outros aparelhos saem da conta." },
  { topic: "conta", q: "Esqueci minha senha. Como recupero?", a: "Na tela de login, toque em Esqueceu a senha? e informe seu e-mail. Enviamos um link de redefinição, válido por 15 minutos e de uso único. Se não chegar, confira o spam e peça outro depois de 1 minuto." },
  { topic: "conta", q: "Aparece Muitas tentativas ao entrar. O que faço?", a: "Depois de várias tentativas erradas o login é bloqueado por alguns minutos, para proteger a conta. Aguarde cerca de 15 minutos ou redefina a senha pelo link de Esqueceu a senha?." },
];

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Busca, tópicos e perguntas frequentes; o filtro é feito no cliente (a lista é pequena e fixa). */
export function HelpCenter() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<Topic | null>(null);
  const q = norm(query.trim());
  const shown = FAQ.filter((f) => (!topic || f.topic === topic) && (!q || norm(`${f.q} ${f.a}`).includes(q)));

  return (
    <>
      <label className="relative flex items-center">
        <span className="sr-only">Buscar dúvida</span>
        <SearchIcon className="pointer-events-none absolute left-3 h-5 w-5 text-ink-soft" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar dúvida (ex.: reserva, sorteio, convite)…"
          className="input select-text !rounded-full !pl-10"
        />
      </label>

      <section aria-labelledby="topics-title" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 id="topics-title" className="section-title">Tópicos</h2>
          {topic && (
            <button type="button" onClick={() => setTopic(null)} className="btn-link">
              Ver todos
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TOPICS.map(({ id, label, Icon, tone }) => (
            <button
              key={id}
              type="button"
              aria-pressed={topic === id}
              onClick={() => setTopic(topic === id ? null : id)}
              className={`card flex flex-col items-start gap-1 border text-left transition ${topic === id ? "border-primary bg-primary-container/25" : "border-outline/60"}`}
            >
              <span aria-hidden="true" className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${tone}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-title-md">{label}</span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq-title" className="flex flex-col gap-2">
        <h2 id="faq-title" className="section-title">Perguntas frequentes</h2>
        <div className="space-y-2">
          {shown.map(({ q: question, a }) => (
            <details key={question} className="card group !p-0">
              <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 text-title-md [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="h-[22px] w-[22px] shrink-0 text-ink-soft transition-transform group-open:rotate-180" />
              </summary>
              <p className="px-4 pb-4 text-body-sm text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
        {shown.length === 0 && <p className="py-3 text-center text-body-sm text-ink-soft">Nenhuma dúvida encontrada para essa busca.</p>}
      </section>
    </>
  );
}
