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
