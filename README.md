# gpTreino

PWA estático em JavaScript nativo com rotina de seis dias: caminhada leve de manhã e treino de força à noite, alternando A/B/C; domingo fica para descanso. O plano sugere exercícios com barra e Super Bands, registra séries e mantém histórico e medidas no armazenamento local do navegador.

Para abrir localmente, execute nesta pasta:

```powershell
py -m http.server 8080
```

Depois acesse `http://localhost:8080`. O navegador precisa de uma origem HTTP segura (localhost ou HTTPS) para habilitar o Service Worker e a instalação do PWA. O plano, histórico e medidas ficam no armazenamento local. As demonstrações em vídeo do YouTube precisam de internet; os exercícios sem vídeo usam animações SVG locais.
