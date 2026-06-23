<div align="center">

# 💸 PreçoCerto

### Precificação inteligente para revendedores brasileiros

[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/TailwindCSS-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

</div>

---

**PreçoCerto** é um SaaS de precificação web + mobile responsivo, 100% em português do
Brasil, que ajuda revendedores a calcular o preço ideal de venda em marketplaces e loja
física — cobrindo custos, impostos, taxas de plataforma e a margem de lucro desejada.

Interface moderna com **temas Dark e Light** alternáveis, cálculos em **tempo real** e
exportação em **PDF** e **Excel/CSV**.

## ✨ Funcionalidades

- **Login / Cadastro** com boas-vindas personalizadas (*"Olá, [nome]! Vamos precificar?"*).
- **Dashboard** com resumo geral (total de produtos, margem média, maior lucro, menor margem),
  cards de atalho e gráfico de barras da margem líquida dos últimos 10 produtos. Produtos com
  margem abaixo de 10% são destacados em vermelho.
- **Calculadora de precificação** com cálculo em tempo real e 3 resultados simultâneos:
  - 🟡 **Preço mínimo** — cobre todos os custos, sem lucro.
  - 🟢 **Preço sugerido** — cobre custos + margem desejada.
  - 🔵 **Preço competitivo** — baseado no preço do concorrente, com análise de viabilidade.
  - Breakdown detalhado (custo total, impostos, taxa da plataforma, lucro em R$ e %) e alertas
    visuais para margem negativa ou abaixo de 10%.
- **Histórico de produtos** com tabela, busca por nome, filtros (plataforma, regime, faixa de
  margem) e ações por linha: Recalcular, Duplicar e Excluir.
- **Configurações de perfil**: nome, foto, regime tributário e plataforma favorita padrão,
  alíquotas e taxas personalizadas, toggle de tema e área de plano/assinatura (futuro).
- **Exportação** em PDF (layout profissional com logo) e Excel/CSV.

## 🧮 Como o preço é calculado

A taxa da plataforma e o imposto incidem sobre o **preço de venda**; a margem é calculada
sobre o preço de venda (método do divisor / markup):

```
custoFixo     = custo + frete de entrada + embalagem + frete de saída
Preço mínimo  = custoFixo / (1 - (taxa% + imposto%) / 100)
Preço sugerido= custoFixo / (1 - (taxa% + imposto% + margem%) / 100)
```

## 🏪 Padrões inclusos (todos editáveis)

| Plataforma      | Taxa            | Regime tributário     | Alíquota |
| --------------- | --------------- | --------------------- | -------- |
| Mercado Livre   | 14% / 19%       | MEI                   | 5%       |
| Shopee          | 14%             | Simples Nacional      | 6%       |
| TikTok Shop     | 8%              | Lucro Presumido       | 13,33%   |
| Amazon          | 15%             | Lucro Real            | manual   |
| Kwai            | 8%              | Não optante (PF)      | 0%       |
| Dafiti          | 20%             |                       |          |
| Loja Física     | 0%              |                       |          |

## 🚀 Rodando o projeto

```bash
npm install      # instala as dependências
npm run dev      # ambiente de desenvolvimento (http://localhost:5173)
npm run build    # build de produção em /dist
npm run preview  # serve o build de produção
```

Os dados (conta, perfil e produtos) são persistidos localmente no navegador via
`localStorage` — não há dados fictícios, o app começa vazio e é alimentado pelo uso real.

## 🛠️ Stack

- **React 18** + **Vite 5** + **React Router**
- **TailwindCSS 3** (tema dark/light via classe)
- **Recharts** (gráficos) · **Lucide Icons** (ícones)
- **jsPDF** + **AutoTable** (PDF) · CSV nativo (Excel)
- Tipografia **Inter**

## 📁 Estrutura

```
src/
├── components/   # Layout, inputs com máscara BR, tema, avatar…
├── context/      # Auth, Theme e Data (providers)
├── lib/          # cálculo de preço, formatação BR, exportação, constantes
└── pages/        # Login, Dashboard, Calculadora, Histórico, Configurações
```
