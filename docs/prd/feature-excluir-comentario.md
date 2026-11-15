# PRD — Excluir comentário

> Tipo: PRD de feature · Data: 2026-11-15
> **Status:** Implementada
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

Esta feature permite remover um comentário **livre** da conversa de uma ocorrência, com rastro visível na thread. O texto original deixa de existir no sistema; permanece um registro de que havia um comentário e de que foi removido (pelo autor ou pela equipe).

Amplia o comportamento atual do CondoResolve, em que comentário publicado era imutável (PRD inicial, Regra 16 / Spec 08). Comentários gerados na **mudança de status** continuam permanentes e passam a ser claramente identificados na conversa.

## 2. Problema que resolve

Hoje, se o morador ou o funcionário publica um comentário com erro (texto errado, tom inadequado, informação sensível por engano), não há como corrigir: o produto não oferece editar nem apagar. A equipe também não consegue retirar da conversa um comentário de morador que precise sair, sem encerrar a ocorrência ou conviver com o texto.

## 3. Público-alvo

- **Morador** autenticado no portal: remove apenas os próprios comentários livres.
- **Funcionário** autenticado no dashboard: remove o próprio comentário livre da equipe e qualquer comentário livre de morador.

## 4. Objetivo do recorte atual

Entregar exclusão de comentário livre no detalhe da ocorrência (portal e dashboard), com permissões explícitas, confirmação, soft delete com limpeza do texto, placeholder na conversa, selo em comentário de mudança de status (não excluível), e contagem da lista coerente com o rastro.

## 5. Funcionalidades

**Essenciais:**

- Distinguir na conversa comentário **livre** vs comentário de **mudança de status** (selo “Mudança de status”).
- Ação de excluir comentário livre, com diálogo de confirmação.
- Soft delete: texto original some do sistema; item permanece na thread com rastro.
- Placeholder: “Comentário removido pelo autor” ou “Comentário removido pela equipe”, conforme quem removeu.
- Manter cabeçalho do autor original, data de criação e data/hora da remoção.
- Permissões: morador só o próprio; funcionário próprio da equipe + qualquer de morador; nunca comentário de outro funcionário.
- Bloquear exclusão de comentário de mudança de status.
- Bloquear exclusão quando a ocorrência estiver Resolvida ou Cancelada.
- Contagem “N comentários” na lista inclui itens soft-deleted.

**Desejáveis:**

- Nenhum neste recorte. O que não entra está na seção 6.

## 6. Fora do escopo

- Restaurar / desfazer exclusão.
- Editar o texto de um comentário.
- Excluir ocorrência, comentário de mudança de status ou histórico de status.
- Tirar o comentário de mudança de status da conversa (redesenho conversa vs histórico).
- Janela de tempo máxima após publicar.
- Notificação de que um comentário foi removido.
- Tela ou relatório de auditoria do texto original (o texto não permanece).
- Alterar regras de quem pode comentar ou mudar status.

## 7. Regras de negócio

- Regra 1: Só comentário **livre** pode ser excluído. Comentário de **mudança de status** nunca é excluído.
- Regra 2: Morador exclui apenas comentário livre em que ele é o autor.
- Regra 3: Funcionário exclui comentário livre próprio (equipe) e qualquer comentário livre de morador. Não exclui comentário de outro funcionário.
- Regra 4: Em ocorrência Resolvida ou Cancelada, ninguém exclui comentário (conversa congelada), mesmo com permissão que valeria se estivesse aberta.
- Regra 5: Enquanto a ocorrência estiver aberta (Aberto, Em Análise ou Em Execução), não há limite de tempo para excluir, desde que a permissão valha.
- Regra 6: Exclusão é soft delete com limpeza do conteúdo: o texto original deixa de existir no sistema; restam metadados do rastro (que foi removido, se foi pelo autor ou pela equipe, quando).
- Regra 7: O item removido permanece na conversa, na mesma ordem, com cabeçalho do autor original (nome, papel, unidade se morador), data de criação, placeholder de remoção e data/hora da remoção.
- Regra 8: Placeholder: se quem removeu é o autor do comentário → “Comentário removido pelo autor”; se um funcionário removeu (próprio ou de morador) → “Comentário removido pela equipe”.
- Regra 9: A contagem de comentários na lista inclui comentários soft-deleted.
- Regra 10: Sempre há confirmação antes de excluir; após confirmar, o texto não volta.
- Regra 11: Comentário de mudança de status aparece na conversa com selo “Mudança de status” e sem ação de excluir.
- Regra 12: Comentário já removido não oferece nova exclusão; não há restaurar.
- Regra 13: Tentativa sem permissão ou em ocorrência encerrada é recusada; a conversa não muda.

## 8. Fluxos principais

### Fluxo 1 — Morador exclui o próprio comentário livre

1. Morador abre o detalhe de uma ocorrência não encerrada.
2. Vê o próprio comentário livre com ação de excluir; comentários de outros e de mudança de status não oferecem excluir para ele.
3. Aciona excluir; o sistema pede confirmação avisando que o texto some e não volta.
4. Confirma. O texto some; o item vira rastro “Comentário removido pelo autor”, mantendo cabeçalho e datas.
5. A quantidade de comentários na lista permanece contando esse item.

### Fluxo 2 — Funcionário exclui comentário livre de morador

1. Funcionário abre o detalhe no dashboard de uma ocorrência não encerrada.
2. Vê ação de excluir em comentários livres de moradores e no próprio comentário livre da equipe; não vê em comentário de outro funcionário nem em mudança de status.
3. Confirma a exclusão.
4. O item mostra “Comentário removido pela equipe”, com cabeçalho do autor original e datas.

### Fluxo 3 — Funcionário exclui o próprio comentário livre

1. Igual ao fluxo 2, no próprio comentário livre (sem selo de mudança de status).
2. Após confirmar, placeholder “Comentário removido pela equipe”.

### Fluxo 4 — Tentativa bloqueada

1. Pessoa tenta excluir comentário de mudança de status, de outro funcionário (sendo funcionário), de outra pessoa (sendo morador), ou em ocorrência encerrada.
2. A ação não é oferecida na interface; se a exclusão chegar mesmo assim, o sistema recusa e nada muda na conversa.

## 9. Critérios de aceite

- O morador consegue excluir o próprio comentário livre em ocorrência aberta, após confirmação.
- O funcionário consegue excluir o próprio comentário livre e qualquer comentário livre de morador, após confirmação.
- O sistema não oferece excluir comentário de mudança de status; esses itens mostram o selo “Mudança de status”.
- O sistema não permite que o morador exclua comentário de outra pessoa.
- O sistema não permite que o funcionário exclua comentário de outro funcionário.
- Em Resolvida/Cancelada, ninguém exclui comentário.
- Após excluir, o texto original não está mais disponível no sistema; a UI mostra o placeholder correto (autor vs equipe).
- O item removido mantém autor original, data de criação e data da remoção.
- A contagem “N comentários” na lista inclui o comentário soft-deleted.
- Não há restaurar nem editar neste recorte.

## 10. Stack

Stack já existente do CondoResolve, em alto nível:

- Next.js (App Router), React, TypeScript, Tailwind, shadcn/ui
- Validação com Zod; mutações via Server Actions
- Supabase (Postgres, Auth da equipe, sessão do morador por cookie JWT no app)
- Detalhe de ocorrência e conversa já compartilhados entre portal e dashboard

Nenhuma tecnologia nova é exigida por esta feature.

## 11. Justificativa da stack

A exclusão é uma extensão do fluxo de comentários que o app já implementa no detalhe da ocorrência e no banco. Reutilizar a mesma stack evita API paralela, mantém as mesmas portas (portal/dashboard) e as mesmas regras de sessão já usadas para publicar comentário.

## 12. Fases de construção

### Fase 1 — Distinção livre vs mudança de status

Objetivo: a conversa e as regras sabem qual comentário é permanente e qual pode ser excluído; a UI identifica mudança de status.

Specs:

- Spec 01 — Tipificar comentário e selo “Mudança de status”

### Fase 2 — Exclusão com rastro

Objetivo: aplicar soft delete, permissões, limpeza do texto e confirmação no detalhe.

Specs:

- Spec 02 — Excluir comentário livre (regras, confirmação e rastro)
- Spec 03 — Contagem na lista e conversa congelada no encerramento

## 13. Specs funcionais detalhadas

> Cada spec deve ser autossuficiente: um agente de codificação vai ler SÓ esta spec (mais as dependências) para montar o plano técnico e implementar. Preencha todos os campos; se um não se aplica, escreva "Não se aplica" e o porquê.

### Spec 01 — Tipificar comentário e selo “Mudança de status”

- **Fase:** Fase 1 — Distinção livre vs mudança de status
- **Objetivo (o quê):** Todo comentário na conversa passa a ser reconhecível como **livre** ou de **mudança de status**. Os de mudança de status exibem o selo “Mudança de status” e não entram na exclusão das specs seguintes.
- **Intenção (por quê):** Hoje o texto obrigatório da troca de status entra na mesma conversa que o comentário livre. Sem distinção, a equipe não entende por que um item não pode ser apagado e a regra de imutabilidade da transição fica frágil.
- **Contexto:** Reutiliza a conversa do detalhe da ocorrência (portal e dashboard). A mudança de status da equipe já grava um comentário na conversa junto com o histórico de status. Publicação de comentário livre permanece como está (Spec 08 do PRD inicial), apenas ganhando a tipagem “livre”.
- **Atores:** Sistema (ao gravar comentário de status); morador e funcionário (ao visualizar a conversa).
- **Descrição do comportamento:** Comentários criados pelo fluxo de “Novo comentário” são do tipo livre. Comentários criados como parte da mudança de status são do tipo mudança de status. Na lista da conversa, itens de mudança de status mostram o selo “Mudança de status” junto do cabeçalho (nome, papel, etc.). Itens livres não mostram esse selo. Nesta spec ainda não existe ação de excluir.
- **Entradas e saídas:** Entram os mesmos dados de criação já existentes (texto + autor + ocorrência), com a origem do fluxo (livre vs mudança de status). Saem comentários tipados na conversa e o selo visível nos de status.
- **Dados/entidades envolvidos (conceitual):** Comentário: texto, autor (morador ou equipe), papel, unidade se morador, data de criação, ocorrência, **tipo** (livre | mudança de status). Comentários já existentes antes desta feature devem ser tratados como **livre**, salvo os que o produto conseguir associar de forma confiável a uma mudança de status já registrada; se não houver associação confiável, permanecem livres e passam a poder ser excluídos nas specs seguintes.
- **Estados e transições:** Tipo é definido na criação e não muda depois. Não se aplica transição de exclusão nesta spec.
- **Regras de negócio:** Regra 1 e Regra 11 (parte do selo). Comentário de mudança de status continua imutável quanto a edição/exclusão até a Spec 02 reforçar a proibição de excluir.
- **Validações:** Toda criação via mudança de status marca tipo mudança de status. Toda criação via campo de novo comentário marca tipo livre.
- **Fluxo do usuário (passo a passo):**
  1. Funcionário muda o status e informa o comentário obrigatório.
  2. Abre (ou atualiza) o detalhe.
  3. Vê o novo item na conversa com selo “Mudança de status”.
  4. Morador ou outro funcionário publica comentário livre e vê o item sem esse selo.
- **Casos de borda e erros:** Comentários antigos sem tipo explícito: default livre, a menos que haja vínculo confiável com histórico de status. Falha ao gravar tipo não deve gravar comentário “sem tipo” ambíguo — criação falha com mensagem já usada no fluxo correspondente.
- **Impacto no existente:** Conversa do detalhe ganha selo; criação na mudança de status passa a tipar; comentários livres existentes continuam aparecendo. Não remove a imutabilidade geral ainda — a Spec 02 altera só a exclusão de livres.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma mudança de status com comentário, quando a conversa é exibida, então o item correspondente mostra o selo “Mudança de status”.
  - Dado um comentário publicado pelo campo Novo comentário, quando a conversa é exibida, então não mostra o selo “Mudança de status”.
  - Dado comentários mistos na mesma ocorrência, quando a conversa é listada, então a ordem cronológica se mantém e cada item reflete o tipo correto.
- **Definição de pronto:** Em portal e dashboard, mudança de status aparece selada; comentário livre não; novos itens nascem tipados de forma consistente.
- **Dependências:** Nenhuma desta feature. Depende do detalhe e dos fluxos de comentário/status já existentes no produto.
- **Fora do escopo desta spec:** Botão excluir, soft delete, placeholders, alteração de contagem, permissões de exclusão.

### Spec 02 — Excluir comentário livre (regras, confirmação e rastro)

- **Fase:** Fase 2 — Exclusão com rastro
- **Objetivo (o quê):** Morador e funcionário excluem comentários livres permitidos, com confirmação, soft delete, limpeza do texto e placeholder na conversa.
- **Intenção (por quê):** Corrigir erro na publicação e permitir que a equipe retire da conversa texto de morador inadequado ou incorreto, sem editar e sem apagar o rastro de que algo existiu.
- **Contexto:** Detalhe da ocorrência no portal e no dashboard; Spec 01 para saber o que é livre vs mudança de status. Sessões: morador (portal) e funcionário (dashboard), como hoje.
- **Atores:** Morador (próprios livres); funcionário (próprios livres da equipe + quaisquer livres de morador).
- **Descrição do comportamento:** Em ocorrência Aberta, Em Análise ou Em Execução, cada comentário livre elegível mostra ação de excluir. Ao acionar, abre confirmação: o texto some e não volta. Se confirmar, o sistema remove o texto original do armazenamento, registra remoção (pelo autor ou pela equipe, com data/hora) e atualiza a conversa: mantém cabeçalho do autor original, data de criação, placeholder e data da remoção. Se cancelar a confirmação, nada muda. Comentário de mudança de status, comentário de outro funcionário (para a equipe), comentário de outra pessoa (para o morador) e comentário já removido não oferecem excluir. Se a exclusão for tentada sem permissão, o sistema recusa.
- **Entradas e saídas:** Entram identidade da sessão, identificador do comentário e confirmação. Saem o item atualizado na conversa (placeholder) ou recusa com mensagem clara. Texto original não permanece recuperável.
- **Dados/entidades envolvidos (conceitual):** Comentário livre: além dos campos já existentes e do tipo, passa a ter situação (ativo | removido), momento da remoção, e classificação de quem removeu (autor | equipe). Quando removido, o corpo do texto deixa de existir.
- **Estados e transições:** Ativo → Removido (somente via exclusão autorizada). Removido não volta a ativo. Mudança de status não entra nessa transição.
- **Regras de negócio:** Regras 1–8, 10–13.
- **Validações:** Comentário existe e é livre; ocorrência não encerrada; sessão válida e ativa; permissão conforme ator; comentário ainda ativo. Confirmação obrigatória na interface.
- **Fluxo do usuário (passo a passo):**
  1. Abre o detalhe de ocorrência não encerrada.
  2. Localiza comentário livre elegível e aciona excluir.
  3. Lê o aviso de confirmação e confirma.
  4. Vê o placeholder adequado (“pelo autor” ou “pela equipe”) com cabeçalho e datas.
- **Casos de borda e erros:**
  - Sem permissão: ação ausente; se chegar ao servidor, recusa e conversa intacta.
  - Ocorrência encerrada entre a abertura do diálogo e a confirmação: recusa; conversa intacta (alinha à Spec 03).
  - Comentário já removido: sem ação; se tentado de novo, recusa.
  - Comentário de mudança de status: sem ação; se tentado, recusa.
  - Funcionário sobre comentário de outro funcionário: sem ação; se tentado, recusa.
  - Sessão expirada ou usuário desativado: exclusão não grava; vale o comportamento de autenticação já do produto.
- **Impacto no existente:** Substitui a regra absoluta “comentário não apaga” apenas para comentários **livres** ativos em ocorrência aberta, nas permissões acima. Comentário de status permanece imutável. UI do detalhe ganha ação e diálogo.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um comentário livre próprio de morador em ocorrência Em Análise, quando ele confirma a exclusão, então o texto some, o placeholder é “Comentário removido pelo autor” e o cabeçalho original permanece.
  - Dado um comentário livre de morador, quando um funcionário confirma a exclusão, então o placeholder é “Comentário removido pela equipe”.
  - Dado o próprio comentário livre de um funcionário, quando ele confirma a exclusão, então o placeholder é “Comentário removido pela equipe”.
  - Dado um comentário de mudança de status, quando a conversa é exibida, então não há ação de excluir.
  - Dado um comentário livre de outro funcionário, quando um funcionário visualiza, então não há ação de excluir.
  - Dado o diálogo aberto, quando a pessoa cancela, então o comentário permanece ativo com o texto original.
  - Dado um comentário já removido, quando a conversa é exibida, então não há nova ação de excluir e o texto original não reaparece.
- **Definição de pronto:** Portal e dashboard aplicam as permissões; confirmação funciona; soft delete com limpeza e placeholders corretos; status e comentários alheios de equipe protegidos.
- **Dependências:** Spec 01 — tipo livre vs mudança de status e selo.
- **Fora do escopo desta spec:** Contagem na lista (Spec 03), restaurar, editar, notificação.

### Spec 03 — Contagem na lista e conversa congelada no encerramento

- **Fase:** Fase 2 — Exclusão com rastro
- **Objetivo (o quê):** Garantir que a lista continue contando comentários soft-deleted e que ocorrência encerrada não permita exclusão.
- **Intenção (por quê):** O rastro faz parte da conversa; a contagem não deve “sumir” um evento que ainda aparece no detalhe. No encerramento, o produto já congela novos comentários — a exclusão não deve reabrir a possibilidade de reescrever o passado.
- **Contexto:** Cards da lista no portal e no dashboard; detalhe com status Resolvido/Cancelado; Spec 02 para o estado removido.
- **Atores:** Morador e funcionário ao listar e ao abrir detalhe encerrado.
- **Descrição do comportamento:** A quantidade exibida no card (“N comentários” / “N comentário”) inclui comentários ativos e removidos daquela ocorrência. Em ocorrência Resolvida ou Cancelada, a UI não oferece excluir em nenhum comentário; se uma exclusão for tentada, o sistema recusa com mensagem coerente (ex.: conversa encerrada / ocorrência encerrada) e nada muda.
- **Entradas e saídas:** Entrada: ocorrência com seus comentários (ativos e removidos) e status. Saída: número na lista; detalhe sem ações de excluir quando encerrada.
- **Dados/entidades envolvidos (conceitual):** Ocorrência (status); comentários (ativos e removidos) ligados à ocorrência; contagem agregada.
- **Estados e transições:** Não se aplica transição nova de status. Exclusão permanece bloqueada enquanto status ∈ {Resolvido, Cancelado}.
- **Regras de negócio:** Regras 4 e 9.
- **Validações:** Antes de excluir, status da ocorrência deve ser aberto (não Resolvido/Cancelado), além das validações da Spec 02.
- **Fluxo do usuário (passo a passo):**
  1. Exclui um comentário livre (Spec 02) e volta à lista (ou atualiza).
  2. Vê a quantidade de comentários ainda incluindo aquele item.
  3. Em outra ocorrência encerrada, abre o detalhe e constata ausência de excluir.
- **Casos de borda e erros:** Zero comentários continua “Nenhum comentário ainda” no detalhe e zero na lista. Só removidos: contagem > 0 e conversa só com placeholders. Encerrada no momento da confirmação: recusa.
- **Impacto no existente:** Ajuste do significado da contagem (passa a incluir removidos). Encerramento passa a congelar também exclusão, não só novos comentários e mudança de status.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado uma ocorrência com 3 comentários em que 1 foi removido, quando a lista é exibida, então a quantidade é 3.
  - Dado uma ocorrência Resolvida com comentários livres ativos, quando morador ou funcionário abre o detalhe, então não há ação de excluir.
  - Dado o diálogo de exclusão aberto e a ocorrência encerrada antes da confirmação, quando a pessoa confirma, então a exclusão falha e o texto permanece.
- **Definição de pronto:** Lista e detalhe encerrado batem com as regras 4 e 9 em portal e dashboard.
- **Dependências:** Spec 02 — estado removido e fluxo de exclusão.
- **Fora do escopo desta spec:** Mudar filtros da lista, notificações, relatórios.

## 14. Ordem recomendada de implementação

1. Spec 01 — Tipificar comentário e selo “Mudança de status”
2. Spec 02 — Excluir comentário livre (regras, confirmação e rastro)
3. Spec 03 — Contagem na lista e conversa congelada no encerramento

Seguir essa ordem evita implementar o botão de excluir antes de o produto saber o que é permanente, e evita ajustar a contagem/encerramento sem o estado “removido” existir.

---

**Decisões confirmadas** (sessão `/questiona`, 2026-11-15): permissões B ampliada; status imutável + selo; encerrada sem exclusão; sem janela de tempo; soft delete com placeholder autor/equipe; texto original apagado; confirmação sempre; cabeçalho original mantido; contagem inclui removidos; fora de escopo restaurar/editar/apagar ocorrência ou histórico.
