# Buddy Buddy Gym

App de acompanhamento de treino de academia, mobile primeiro: mostra o treino do dia, permite marcar cada série e demonstra a execução de cada exercício.

## Stack

- React + Vite + TypeScript
- Tailwind CSS v4 (tokens do design system em `src/styles/tokens.css`)
- React Router — navegação entre seções
- Zustand (`persist`) — estado global salvo no dispositivo
- dnd-kit — reordenação da rotação de treinos
- lucide-react — ícones
- vite-plugin-pwa — app instalável (fase futura)

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento sobe exposto na rede local (`vite --host`): o terminal mostra um endereço `Network` (ex.: `http://192.168.0.10:5173`) para abrir no celular conectado ao mesmo Wi-Fi. Os dados de treino ficam salvos em cada navegador, então o celular tem os próprios registros.

Outros scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Design system

Tema escuro (padrão) e claro, trocados com `data-theme="dark" | "light"` no `<html>`. Cores, sombras, raios e estilos de texto estão disponíveis como utilitários do Tailwind, por exemplo `bg-surface-100`, `text-ink-muted`, `text-brand-text`, `bg-brand-gradient`, `shadow-card`, `rounded-lg`, `text-title-lg`.

Fontes: Sora (títulos e números) e Manrope (texto), via Google Fonts.

## Publicação (GitHub Pages)

O workflow `.github/workflows/deploy.yml` faz o build e publica o app a cada push na `main` (também dá para rodar manualmente na aba **Actions**). Endereço: `https://fid3lles.github.io/buddy-buddy-gym/`.

- Na primeira vez: em **Settings → Pages** do repositório, escolha **GitHub Actions** como fonte (*Source*).
- É uma **versão de testes**: começa com o mock do Pedro e mostra a seção **Desenvolvimento** em Ajustes (`VITE_DEV_TOOLS=true` no workflow; remova a variável para esconder).
- `BASE_PATH` define o caminho do site (`/buddy-buddy-gym/`); localmente o app continua na raiz.
- O `404.html` é uma cópia do `index.html`, para que abrir ou atualizar uma rota (ex.: `/treinar`) funcione no Pages.

## Banco de exercícios

Os 963 exercícios do app vêm do [gifdotreino.com](https://www.gifdotreino.com) (uso licenciado), já convertidos:

- `src/data/exerciciosGifdotreino.ts`: lista dos exercícios (id, nome, grupo muscular, tags de busca e caminhos da mídia);
- `public/exercicios/videos/<id>.mp4`: demonstração em MP4 (loop, sem áudio);
- `public/exercicios/miniaturas/<id>.webp`: miniatura.
