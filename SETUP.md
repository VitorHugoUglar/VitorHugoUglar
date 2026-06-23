# 🛠️ Guia de configuração — PreçoCerto

Este guia explica, passo a passo, como configurar o **Supabase** (banco + autenticação),
o **Mercado Pago** (assinaturas) e rodar o projeto localmente.

> 💡 **Modo demonstração:** sem nenhuma configuração, o app já roda — autenticação e dados
> ficam salvos apenas no navegador e o checkout é simulado. Para o backend real, siga abaixo.

---

## 1. Pré-requisitos

- Node.js 18+ e npm
- Conta no [Supabase](https://supabase.com)
- Conta no [Mercado Pago](https://www.mercadopago.com.br/developers) (Desenvolvedores)
- (Opcional) [Supabase CLI](https://supabase.com/docs/guides/cli) para publicar as Edge Functions

---

## 2. Instalar e rodar

```bash
npm install
cp .env.example .env   # depois preencha as variáveis (passos 3 e 4)
npm run dev            # http://localhost:5173
```

Outros comandos:

```bash
npm run build          # build de produção (/dist)
npm run preview        # serve o build
npm run build:single   # gera um HTML único autossuficiente (dist-single/index.html)
```

---

## 3. Configurar o Supabase

1. Crie um projeto em **supabase.com → New project**.
2. Em **Project Settings → API**, copie:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`
3. Cole esses valores no seu arquivo `.env`.
4. Abra o **SQL Editor**, cole o conteúdo de [`database.sql`](./database.sql) e clique em **Run**.
   Isso cria as tabelas (`profiles`, `produtos`, `pagamentos`), ativa o **RLS** e cria o
   **trigger** que gera o perfil automaticamente (plano `free`, status `trial`, 14 dias).
5. Em **Authentication → Providers → Email**, confirme que o provedor de e-mail está ativo.
   - Para testes rápidos, desative "Confirm email" para já entrar após o cadastro.
6. Em **Authentication → URL Configuration**, adicione a URL do app em *Redirect URLs*
   (ex.: `http://localhost:5173` e a URL de produção). Necessário para a recuperação de senha.

Pronto — login, cadastro e recuperação de senha já funcionam contra o Supabase.

---

## 4. Configurar o Mercado Pago (assinaturas)

1. Acesse **Mercado Pago → Suas integrações** e crie uma aplicação (tipo *Assinaturas*).
2. Copie as credenciais:
   - `Public Key` → `VITE_MP_PUBLIC_KEY`
   - `Access Token` → **secreto**, NÃO vai no `.env` do frontend (ver passo 5).
3. (Opcional) Crie planos de assinatura (preapproval plans) para Starter, Pro e Anual e
   copie os IDs para `VITE_MP_PLAN_ID_STARTER`, `VITE_MP_PLAN_ID_PRO`, `VITE_MP_PLAN_ID_ANUAL`.
   - Se não criar planos, as Edge Functions criam assinaturas avulsas com os valores
     R$ 29 / R$ 49 / R$ 399 automaticamente.

---

## 5. Publicar as Edge Functions

As funções ficam em `supabase/functions/`:

- **`criar-assinatura`** — cria a assinatura no MP e devolve a URL do checkout (mantém o
  Access Token seguro no servidor).
- **`mp-webhook`** — recebe as notificações do MP e atualiza `profiles` e `pagamentos`.

```bash
# autentique a CLI e aponte para o projeto
supabase login
supabase link --project-ref SEU_PROJECT_REF

# defina os segredos (NUNCA com prefixo VITE_)
supabase secrets set MP_ACCESS_TOKEN="APP_USR-...."
supabase secrets set MP_WEBHOOK_SECRET="sua_assinatura_secreta"

# publique as funções
supabase functions deploy criar-assinatura
supabase functions deploy mp-webhook --no-verify-jwt
```

> `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` já são injetados automaticamente nas funções.

No `.env` do frontend, defina:

```
VITE_FUNCTIONS_URL=https://SEU_PROJETO.supabase.co/functions/v1
```

---

## 6. Configurar o Webhook no painel do Mercado Pago

Em **Mercado Pago → Webhooks**, cadastre a URL:

```
https://SEU_PROJETO.supabase.co/functions/v1/mp-webhook
```

Eventos a assinar: **Assinaturas (preapproval)** e **Pagamentos (payment)**.
Copie a *chave secreta* gerada e use-a no `MP_WEBHOOK_SECRET` (passo 5).

O webhook trata:

| Evento do MP | Ação no banco                                      |
| ------------ | -------------------------------------------------- |
| `authorized` | `profiles.status_assinatura = 'ativa'` + validade  |
| `cancelled`  | `profiles.status_assinatura = 'cancelada'`         |
| `paused`     | `profiles.status_assinatura = 'expirada'`          |
| `payment`    | insere registro em `pagamentos`                    |

---

## 7. Controle de acesso por plano

O hook [`src/hooks/usePlano.js`](./src/hooks/usePlano.js) centraliza as regras:

| Plano        | Salvar produtos | PDF | Excel |
| ------------ | --------------- | --- | ----- |
| free / trial | ❌ (0)          | ❌  | ❌    |
| starter      | ✅ até 20       | ✅  | ❌    |
| pro / anual  | ✅ ilimitado    | ✅  | ✅    |

Componentes prontos para usar junto do hook:

- `<BannerPlano />` — banner "Assine para salvar produtos" (some sozinho para quem pode salvar).
- `<ModalUpgrade mensagem="..." onFechar={...} />` — modal "Faça upgrade para continuar".

Exemplo de uso ao salvar/exportar:

```jsx
import { usePlano } from '../hooks/usePlano'
import ModalUpgrade from '../components/ModalUpgrade'

const { podeSalvar, podeExportarExcel, mensagemBloqueio } = usePlano()
const [bloqueio, setBloqueio] = useState(null)

function handleSalvar() {
  if (!podeSalvar) return setBloqueio(mensagemBloqueio)
  // ...salvar normalmente
}

{bloqueio && <ModalUpgrade mensagem={bloqueio} onFechar={() => setBloqueio(null)} />}
```

> As telas existentes (Dashboard, Calculadora, Histórico, Configurações) **não foram
> alteradas**. Para ativar o bloqueio visual nelas, basta inserir esses componentes/checagens
> nos pontos de salvar e exportar, conforme o exemplo acima.

---

## 8. Variáveis de ambiente (resumo)

| Variável                   | Onde         | Secreta? | Descrição                                  |
| -------------------------- | ------------ | -------- | ------------------------------------------ |
| `VITE_SUPABASE_URL`        | frontend     | não      | URL do projeto Supabase                    |
| `VITE_SUPABASE_ANON_KEY`   | frontend     | não      | Chave pública anon                         |
| `VITE_MP_PUBLIC_KEY`       | frontend     | não      | Public Key do Mercado Pago                 |
| `VITE_MP_PLAN_ID_*`        | frontend     | não      | IDs dos planos de assinatura no MP         |
| `VITE_FUNCTIONS_URL`       | frontend     | não      | Base das Edge Functions                    |
| `MP_ACCESS_TOKEN`          | Edge Function| **sim**  | Access Token do MP                         |
| `MP_WEBHOOK_SECRET`        | Edge Function| **sim**  | Segredo de validação do webhook            |
| `SUPABASE_SERVICE_ROLE_KEY`| Edge Function| **sim**  | Injetada automaticamente nas funções       |

⚠️ **Nunca** exponha `MP_ACCESS_TOKEN` ou a service role key no frontend nem em variáveis
`VITE_*`. Elas devem existir apenas nas Edge Functions / no backend.
