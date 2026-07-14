# Tailwind CSS v4 — Configuración y Uso

## 1. Introducción

Este proyecto usa **Tailwind CSS v4** con el nuevo sistema de configuración **CSS-first** (no hay `tailwind.config.js`). Toda la personalización se define en `globals.css`.

---

## 2. Stack

| Librería | Versión | Propósito |
|---|---|---|
| `tailwindcss` | ^4.3.2 | Framework CSS utility-first |
| `@tailwindcss/postcss` | ^4.3.2 | Plugin PostCSS para Tailwind v4 |
| `postcss` | ^8.5.16 | Procesador CSS |

---

## 3. Configuración

### 3.1 `globals.css`

**Archivo:** `src/app/globals.css`

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

html { height: 100%; }

html, body {
  max-width: 100vw;
  overflow-x: hidden;
}

body {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: white;
  color: #171717;
}

.dark body {
  background-color: #0a0a0a;
  color: #ededed;
}

* { box-sizing: border-box; padding: 0; margin: 0; }
a { color: inherit; text-decoration: none; }

@media print {
  header, nav, .no-print, footer { display: none !important; }
  body { background: white !important; color: black !important; }
  .print-area { max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
  .print-area table { font-size: 11px !important; }
  .print-area th, .print-area td { padding: 4px 6px !important; }
}
```

### 3.2 `@import "tailwindcss"`

En Tailwind v4, **no se usa** `@tailwind base/components/utilities`. Una sola línea `@import "tailwindcss"` importa todo.

### 3.3 `@custom-variant dark`

```css
@custom-variant dark (&:where(.dark, .dark *));
```

Define la variante `dark:` para que funcione con la clase `.dark` en el `<html>`. Esto es necesario porque el `ThemeProvider` aplica `document.documentElement.classList.toggle('dark', isDark)`.

**Uso:**
```html
<div class="bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
```

### 3.4 Colores explícitos

Los colores de fondo y texto se definen explícitamente en CSS:

```css
body {
  background-color: white;
  color: #171717;
}
.dark body {
  background-color: #0a0a0a;
  color: #ededed;
}
```

Esto asegura que no haya flash de contenido sin estilo (FOUC) durante la carga.

---

## 4. Sistema de Tema (Dark Mode)

`ThemeProvider` maneja el tema aplicando/removiendo la clase `dark` en `<html>`:

```typescript
// ThemeProvider.tsx
const isDark = resolvedTheme === 'dark';
document.documentElement.classList.toggle('dark', isDark);
```

El `@custom-variant dark` en el CSS hace que las clases `dark:` se activen cuando el elemento ancestro tiene clase `dark`.

### Patrón típico de colores

```html
<div class="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800">
```

Paleta usada consistentemente:

| Propósito | Light | Dark |
|---|---|---|
| Fondo página | `white` | `#0a0a0a` (gray-950) |
| Fondo tarjeta | `white` | `gray-900` |
| Fondo hover | `gray-50` | `gray-800` |
| Borde | `gray-200` | `gray-800` |
| Texto primario | `gray-900` | `white` |
| Texto secundario | `gray-500`/`gray-600`/`gray-700` | `gray-300`/`gray-400` |
| Acción primaria | `blue-600` | `blue-600` (hover: `blue-700`) |
| Badge éxito | `green-100`/`green-700` | `green-900/30`/`green-400` |
| Badge error | `red-100`/`red-700` | `red-900/30`/`red-400` |

---

## 5. Tailwind v4 vs v3 — Diferencias clave

| Aspecto | v3 | v4 |
|---|---|---|
| Configuración | `tailwind.config.js` | CSS-first (`@import "tailwindcss"`) |
| Dark mode | `darkMode: 'class'` | `@custom-variant dark (...)` |
| Import | `@tailwind base/components/utilities` | `@import "tailwindcss"` |
| Plugin PostCSS | `tailwindcss` | `@tailwindcss/postcss` |
| Valores personalizados | `theme.extend` en config | `@theme` en CSS |

---

## 6. Print Styles

El CSS incluye media queries para impresión:

```css
@media print {
  header, nav, .no-print, footer { display: none !important; }
  body { background: white !important; color: black !important; }
  .print-area { max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
  .print-area table { font-size: 11px !important; }
  .print-area th, .print-area td { padding: 4px 6px !important; }
}
```

- Oculta `header`, `nav`, `footer` y elementos con clase `.no-print`
- Fuerza fondo blanco y texto negro
- Optimiza tablas dentro de `.print-area` para papel

**Uso en componentes:**
```html
<button class="no-print">Imprimir</button>
<div class="print-area">
  <table>...</table>
</div>
```

---

## 7. Loading States (Spinner)

Patrón de spinner usado en toda la app:

```html
<div class="flex items-center justify-center min-h-[60vh]">
  <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
</div>
```

Propiedades:
- `animate-spin` — Animación de rotación de Tailwind
- `border-4 border-blue-600 border-t-transparent` — Círculo con borde superior transparente

---

## 8. Patrones de layout comunes

### Contenedor principal

```html
<div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
```

### Grid de tarjetas

```html
<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <Link href="/ruta" class="block">
    <div class="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
      <h3>Card Title</h3>
      <p>Card description</p>
    </div>
  </Link>
</div>
```

### Tabla

```html
<div class="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
  <table class="w-full text-sm">
    <thead>
      <tr class="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
        <th class="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Columna</th>
      </tr>
    </thead>
    <tbody>
      <tr class="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
        <td class="px-4 py-3">Valor</td>
      </tr>
    </tbody>
  </table>
</div>
```

### Input

```html
<input
  class="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700
         bg-white dark:bg-gray-800 text-sm
         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
/>
```

### Badge de estado

```html
<span class="px-2 py-1 rounded-full text-xs font-medium
             bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
  Activo
</span>
```

---

## 9. Animaciones y transiciones

| Clase | Uso |
|---|---|
| `transition-colors` | Hover en botones y links |
| `transition-all duration-200` | Hover en tarjetas |
| `hover:shadow-lg` | Elevación en hover |
| `animate-spin` | Spinner de carga |
| `hover:scale-105` | (ocasional) Escala en hover |

---

## 10. Responsive design breakpoints

| Breakpoint | Prefijo | Descripción |
|---|---|---|
| `640px` | `sm:` | Tablets pequeñas |
| `768px` | `md:` | Tablets grandes / desktop pequeño |
| `1024px` | `lg:` | Desktop |
| `1280px` | `xl:` | Desktop grande |

Ejemplos comunes:
- `hidden md:flex` — oculto en mobile, visible desde md
- `md:hidden` — visible solo en mobile
- `sm:grid-cols-2 lg:grid-cols-4` — responsive columns

---

## 11. Dependencias

```json
{
  "@tailwindcss/postcss": "^4.3.2",
  "postcss": "^8.5.16",
  "tailwindcss": "^4.3.2"
}
```

No se necesita `autoprefixer` — está incluido en Tailwind v4.

*Documento generado para el proyecto Control Pacientes Pediátrico.*
