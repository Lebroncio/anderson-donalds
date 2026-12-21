# 🍔 Anderson Donalds — Autoatendimento de lanchonete

App de autoatendimento (self checkout) para lanchonete: o cliente escolhe se vai comer no local ou levar, monta o pedido pelo cardápio, informa nome e CPF e acompanha o status em "Meus pedidos". O pagamento online usa o Stripe em modo de teste.

🌐 **Teste agora:** https://anderson-donalds.vercel.app (abra no celular e use "Adicionar à tela inicial" para instalar como app)

Projeto desenvolvido a partir do **Bootcamp Self Checkout** do [Full Stack Club](https://fullstackclub.com.br), com melhorias de segurança feitas por mim (veja abaixo).

## 🛠️ Tecnologias

- **Next.js 15** (App Router, Server Components e Server Actions) + **React 19** + **TypeScript**
- **Prisma** + **PostgreSQL**
- **Tailwind CSS** + **shadcn/ui**
- **React Hook Form** + **Zod** (validação)
- **Stripe** (Checkout + webhook)
- **Playwright** (teste de ponta a ponta)

## ✨ Funcionalidades

- Escolha entre **comer no local** ou **para levar**
- Cardápio com categorias (Combos, Lanches, Fritas, Bebidas, Sobremesas)
- Página do produto com descrição, ingredientes e quantidade
- Sacola com aumento, redução e remoção de itens
- Finalização do pedido com nome e CPF
- "Meus pedidos" com status: Pendente, Pagamento confirmado, Em preparo, Finalizado
- Pagamento com cartão via Stripe (opcional; sem as chaves, o pedido fica para pagamento no balcão)

## 🔐 Segurança

Meu foco de carreira é segurança, então fui além do projeto original nestes pontos:

| Risco | O que fiz |
|---|---|
| **Cliente alterar o preço** pelo navegador | O navegador envia só o ID do produto e a quantidade. Preço e total são recalculados no servidor a partir do banco. |
| **Dados de entrada maliciosos** | Toda Server Action valida a entrada com Zod: tamanho do nome, CPF, método de consumo, quantidade (1 a 20), IDs no formato UUID e produtos que realmente pertencem ao restaurante. |
| **CPF exposto na URL** | No projeto original o CPF ia na URL (`?cpf=`), ficando no histórico e nos logs. Aqui ele fica num **cookie httpOnly** (inacessível ao JavaScript), com escopo no caminho do restaurante e validade de 24h. Na tela aparece mascarado: `529.***.***-25`. |
| **CPF inválido** | Validação pelos dígitos verificadores, no navegador **e** no servidor. CPFs como `111.111.111-11` são recusados. |
| **Webhook falsificado** (alguém marcar pedido como pago) | A rota `/api/stripe/webhook` verifica a **assinatura do Stripe**. Sem assinatura ou com assinatura errada, responde 400. Um pedido só muda de "Pendente" para "Pago" uma vez. |
| **Gerar pagamento de pedido alheio** | A criação do checkout confere se o pedido pertence ao CPF do cookie e ainda está pendente. |
| **Segredos no código** | Chaves do banco e do Stripe só em variáveis de ambiente. O `.env` está no `.gitignore` e há um `.env.example` sem valores. |
| **Dependências vulneráveis** | Next.js atualizado de 15.1.6 (com falhas conhecidas) para 15.5.x. Rodei `npm audit fix`. |
| **Cabeçalhos HTTP** | `X-Frame-Options: DENY` (contra clickjacking), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` e remoção do `X-Powered-By`. |
| **Imagens de origem desconhecida** | O `next/image` só aceita imagens do próprio site (`public/marca/`), nenhum domínio externo é liberado. |
| **Busca por slug duplicado** | O `slug` do restaurante é único no banco. |

**Limitação conhecida:** como no projeto original, quem souber o CPF de outra pessoa consegue ver os pedidos dela. Num sistema real, eu adicionaria confirmação por código via SMS ou e-mail antes de mostrar os pedidos.

## 🧪 Testes

- `tests/e2e_pedido.py`: abre o app num navegador, escolhe "Para levar", adiciona 2 itens, tenta finalizar com CPF inválido (deve ser bloqueado), finaliza com CPF válido e confere que o pedido aparece em "Meus pedidos", que o CPF não está na URL e que aparece mascarado.
- `tests/webhook-assinatura.js`: envia ao webhook uma chamada sem assinatura, uma com assinatura falsa e uma válida. Só a válida é aceita.

## 🚀 Como rodar

Pré-requisitos: Node.js 20+ e PostgreSQL.

```bash
git clone https://github.com/Lebroncio/anderson-donalds.git
cd anderson-donalds
cp .env.example .env          # preencha o DATABASE_URL
npm install
npx prisma migrate deploy     # cria as tabelas
npx prisma db seed            # cadastra o restaurante e o cardápio
npm run dev                   # http://localhost:3000
```

Para o pagamento, crie uma conta no Stripe, use as chaves de **teste** (`sk_test_...`) no `.env` e rode `stripe listen --forward-to localhost:3000/api/stripe/webhook` para receber os webhooks localmente.

## 📸 Telas

| Boas-vindas | Cardápio | Produto | Meus pedidos |
|---|---|---|---|
| ![Boas-vindas](docs/01-boas-vindas.png) | ![Cardápio](docs/02-cardapio.png) | ![Produto](docs/03-produto.png) | ![Meus pedidos](docs/06-meus-pedidos.png) |

### Marca própria

O curso usa a marca e as fotos de uma rede de fast food real. Para publicar o projeto, troquei tudo por uma **marca fictícia**: logo, capa e ilustrações de cada produto foram desenhados em vetor por [`scripts/gerar-marca.py`](scripts/gerar-marca.py), e os nomes e descrições do cardápio são inventados. O app também tem manifest e ícone, então pode ser instalado no celular.

## 🎓 Certificado

Bootcamp Self Checkout — Full Stack Club · 18 horas · concluído em 21/12/2026.

## 🙏 Créditos

Layout (Figma) e estrutura base do projeto: Full Stack Club / Full Stack Week. Marca própria, cardápio, adaptações, deploy e melhorias de segurança: Anderson. Projeto de estudo, sem vínculo com nenhuma rede de restaurantes.
