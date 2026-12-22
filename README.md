# TuneHop

**Pruébala: https://tunehop.vercel.app**

Copia tus playlists de Spotify a TIDAL.

![Pantalla de inicio de TuneHop](docs/img/tunehop-inicio.png)

**Estado:** en desarrollo. Subiendo la playlist en un archivo la puede usar cualquiera; con la cuenta de Spotify, 5 personas, el límite de su API.

**Quién hizo qué:** la idea y las decisiones son mías; el código lo escribe Claude Code.

## Qué es

TuneHop es una aplicación web que copia playlists de Spotify a TIDAL. Empareja las canciones por su código universal (ISRC) y no por el título.

Cómo se usa, sin conectar Spotify:
1. Exporta tu playlist a un archivo CSV con Exportify
2. [Súbelo a TuneHop](https://tunehop.vercel.app/es/archivo)
3. Conecta tu cuenta de TIDAL
4. TuneHop busca las canciones, crea la playlist y te dice cuáles no ha encontrado

![Pantalla para subir la playlist en un archivo](docs/img/tunehop-archivo.png)

Tus datos se borran al cerrar la sesión. No guardamos nada.

## Modelo de acceso (importante)

La API de Spotify limita las apps en **modo desarrollo a 5 usuarios** y la cuota extendida solo se concede a organizaciones (≥250.000 MAU). Por eso TuneHop **no** es una app pública única que lea Spotify en nombre de todo el mundo: es **un motor con varias puertas de entrada**.

| Puerta | Entrada | ¿Usa la API de Spotify? | Estado |
|---|---|---|---|
| 1. Cuenta de Spotify | Login de Spotify (máx. 5 personas) | Sí | Funciona |
| 2. Autoalojado (tu propia app) | Login con tu Client ID | Sí (la tuya) | Pendiente |
| 4. Archivo | Subes un CSV exportado | **No** | Funciona, abierta a cualquiera |
| 5. Playlist pública | Enlace público, sin login | Sí (datos públicos) | Pendiente |
| 6. Open source autoalojado | = puerta 2 + guía | Sí | Pendiente |

Detalle y plan en [`docs/tech-decision-puertas.md`](docs/tech-decision-puertas.md).

## Requisitos

- Node.js 20.9 o superior
- npm o yarn
- Cuenta en Spotify Developer Dashboard
- Cuenta en TIDAL Developer Portal (developer.tidal.com)

## Instalación local

```bash
# Clonar el repositorio
git clone https://github.com/mcaparrosgu/tunehop-app.git
cd tunehop-app

# Instalar dependencias
npm install

# Copiar variables de entorno
cp .env.example .env.local

# Rellenar valores reales en .env.local (ver sección siguiente)

# Ejecutar en modo desarrollo
npm run dev
```

Abre http://localhost:3000 en tu navegador.

## Variables de entorno

Rellena `.env.local` con tus claves reales:

| Variable | Dónde obtenerla |
|---|---|
| `SPOTIFY_CLIENT_ID` | [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) |
| `SPOTIFY_CLIENT_SECRET` | Spotify Developer Dashboard → tu app → Settings |
| `TIDAL_CLIENT_ID` | [TIDAL Developer Portal](https://developer.tidal.com) |
| `TIDAL_CLIENT_SECRET` | TIDAL Developer Portal → tu app |

**NUNCA subas `.env.local` a git.** Ya está en `.gitignore`.

## Desplegar tu propia copia en Vercel

1. Sube el código a GitHub
2. Conecta el repositorio a [Vercel](https://vercel.com)
3. Configura las variables de entorno en Vercel Dashboard → Settings → Environment Variables
4. Configura los Redirect URIs en Spotify y TIDAL apuntando a tu URL de Vercel

## Tecnologías

- [Next.js](https://nextjs.org/) — Framework de React
- [TypeScript](https://www.typescriptlang.org/) — JavaScript con tipos
- [Tailwind CSS](https://tailwindcss.com/) — Estilos
