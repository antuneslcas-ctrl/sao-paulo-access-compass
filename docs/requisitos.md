# Rota Livre — Documento de Requisitos

**Disciplina:** Engenharia de Software III
**Projeto:** Rota Livre — Mapa de Acessibilidade Urbana
**Versão:** 1.0 · dezembro de 2026
**Autor:** Lucas Antunes

---

## 1. Visão

Pessoas com deficiência, pessoas idosas e quem cuida de crianças pequenas não têm, hoje, uma
forma simples de saber se um trajeto é realmente utilizável antes de sair de casa. O Rota Livre
reúne vistorias de campo em um mapa público e devolve uma nota objetiva por ponto, para que a
decisão de sair, pedir ajuda ou mudar a rota seja tomada antes de chegar ao local.

**Problema resolvido:** a informação sobre acessibilidade está espalhada, desatualizada e em
linguagem técnica de laudo.

**Proposta de valor:** uma nota de 0 a 100 por ponto, com a situação em três níveis e a
observação do que exatamente impede a passagem.

---

## 2. Personas

### P1 — Marina, 34, usuária de cadeira de rodas
Trabalha no centro e precisa de rotas niveladas. **Objetivo:** saber se a estação tem elevador
em operação antes de descer de casa. **Dor:** chegar e encontrar o elevador interditado.

### P2 — Sr. Aldo, 71, baixa visão
Anda sozinho com bengala. **Objetivo:** encontrar calçadas com piso tátil contínuo e sem
obstáculos. **Dor:** o piso tátil interromper no meio da rota ou estar coberto por mobiliário.

### P3 — Fernanda, 29, mãe de criança em carrinho
**Objetivo:** achar banheiro público acessível e calçada com rampa. **Dor:** rampa com
inclinação excessiva e sem corrimão.

### P4 — Equipe de vistoria (aluno extensionista)
**Objetivo:** registrar um ponto auditado de forma padronizada. **Dor:** planilhas soltas sem
critério comum de avaliação.

---

## 3. Escopo

### Dentro do escopo
- Espaço público: calçadas, rampas, pisos táteis, travessias.
- Transporte: estações de metrô, terminais de ônibus.
- Equipamentos de uso coletivo: saúde, lazer, cultura, banheiros públicos, estacionamento PCD.
- Registro de relatos de barreira pela comunidade.

### Fora do escopo
- Avaliação de interiores privados e comércios.
- Laudo técnico de engenharia ou responsabilidade ART.
- Roteirização porta a porta (cálculo de trajeto).
- Uso comercial dos dados.

---

## 4. Requisitos funcionais

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-01 | O sistema deve exibir os pontos auditados sobre um mapa interativo. | Alta |
| RF-02 | O sistema deve classificar cada ponto em acessível, parcial ou crítico a partir da nota. | Alta |
| RF-03 | O sistema deve filtrar os pontos por situação. | Alta |
| RF-04 | O sistema deve filtrar os pontos por tipo (calçada, rampa, transporte, etc.). | Média |
| RF-05 | O sistema deve buscar pontos por nome, endereço ou bairro. | Média |
| RF-06 | O sistema deve ordenar a lista por nota, da maior para a menor e vice-versa. | Baixa |
| RF-07 | O sistema deve exibir o detalhe do ponto: nota, endereço, observações e relatos. | Alta |
| RF-08 | O sistema deve permitir o envio de um relato de barreira com validação de campos. | Alta |
| RF-09 | O sistema deve confirmar o recebimento do relato ao usuário. | Alta |
| RF-10 | O sistema deve exibir a metodologia de cálculo da nota e o escopo do projeto. | Média |
| RF-11 | O sistema deve apresentar indicadores agregados: total auditado, % acessível, críticos e bairros. | Média |

## 5. Requisitos não funcionais

| ID | Requisito | Critério de aceite |
| --- | --- | --- |
| RNF-01 | **Acessibilidade** — conformidade mínima WCAG 2.1 AA. | Contraste >= 4.5:1, foco sempre visível, navegação por teclado, `aria-*` corretos |
| RNF-02 | **Legibilidade** — fonte desenhada para baixa visão. | Atkinson Hyperlegible em todo o texto de leitura |
| RNF-03 | **Não depende só de cor** — o estado precisa ser lido sem visão cromática. | Todo estado tem ícone + texto |
| RNF-04 | **Desempenho** — o mapa não bloqueia a primeira leitura da página. | Leaflet carregado após a hidratação, com `import()` dinâmico |
| RNF-05 | **Portabilidade** — o mesmo build roda em qualquer plataforma com preset Nitro. | Deploy na Vercel sem alterar código |
| RNF-06 | **Manutenibilidade** — regra de negócio isolada da interface. | Nota e filtros em `src/data/accessibility.ts`, com testes |
| RNF-07 | **Respeito às preferências do usuário** — animações podem ser desligadas. | `prefers-reduced-motion` reduzido |
| RNF-08 | **Responsividade** — uso em celular a partir de 360 px. | Menu recolhido e mapa com altura reduzida |

---

## 6. Regras de negócio

| ID | Regra |
| --- | --- |
| RN-01 | A situação é sempre derivada da nota; nunca é informada à parte. |
| RN-02 | Nota >= 75 é **Acessível**; 45 a 74 é **Parcial**; abaixo de 45 é **Crítico**. |
| RN-03 | A nota é limitada ao intervalo 0 a 100. |
| RN-04 | A média de acessibilidade considera apenas pontos já auditados. |
| RN-05 | Um relato enviado pela comunidade entra na fila de vistoria e não altera a nota sozinho. |
| RN-06 | Todo ponto precisa de endereço, bairro, coordenada e data da última vistoria. |

---

## 7. Modelo de dados (resumo)

`Ponto` é a entidade central: nome, tipo, nota, situação derivada, endereço, bairro,
coordenadas, observações, data da última vistoria e contagem de relatos.
`Relato` referencia um ponto e guarda descrição, impacto e contato opcional.
`Vistoria` aplica o checklist de 12 critérios e produz a nota do ponto.

---

## 8. Riscos

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Dados desatualizados no mapa | Alto | Data da última vistoria visível em cada ponto |
| Nota interpretada como laudo oficial | Médio | Aviso de uso acadêmico e dados sintéticos no rodapé |
| Tiles do OpenStreetMap indisponíveis | Médio | Componente de fallback com aviso e lista mantida |
| Escopo crescer para roteirização | Médio | Escopo fechado documentado neste arquivo |

---

## 9. Critério de aceite da entrega

- [x] Mapa com os pontos auditados e filtro por situação funcionando.
- [x] Lista com busca, filtro por tipo e ordenação por nota.
- [x] Formulário de relato validado com confirmação.
- [x] Testes automatizados cobrindo a regra de nota e os filtros.
- [x] Documentação de requisitos, diagramas UML e passo a passo de deploy.
