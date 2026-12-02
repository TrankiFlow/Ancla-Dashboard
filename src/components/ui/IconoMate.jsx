// IconoMate.jsx - Matecito TrankiFlow para donaciones
// Se usa igual que los iconos de Lucide: <IconoMate size={22} strokeWidth={1.5} color="currentColor" />

export default function IconoMate({
  size = 22,
  color = "currentColor",
  className = "",
  strokeWidth = 1.5, // Valor por defecto estilo Lucide (podés subirlo a 2 o 2.5 si lo querés más grueso)
  title = "Invitame un mate",
}) {
  // TRUCO DE ESCALA:
  // Los iconos de Lucide trabajan en un lienzo de 24x24, pero este SVG usa un sistema de 5120x5120.
  // Multiplicamos el strokeWidth por 35 para que el grosor sea visualmente equivalente al de Lucide.
  // Si ves que 35 es poco, probá subir este número a 50 o 60.
  const grosorAjustado = strokeWidth * 100;

  return (
    <svg
      version="1.0"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title}
      viewBox="0 0 512.000000 512.000000"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* 
        El grupo <g> contiene toda la ilustración sin modificar.
        Para engrosar el dibujo sin alterar su forma:
        1. Usamos fill={color} para el relleno base.
        2. Agregamos stroke={color} (antes estaba en "none") para dibujar un contorno del mismo color.
        3. Aplicamos strokeWidth={grosorAjustado} para darle cuerpo a ese contorno.
        4. strokeLinejoin y strokeLinecap en "round" suavizan las esquinas para que coincida con el estilo redondeado de Lucide.
      */}
      <g
        transform="translate(0.000000,512.000000) scale(0.100000,-0.100000)"
        fill={color}
        stroke={color}
        strokeWidth={grosorAjustado}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M3809 5096 c-74 -39 -689 -405 -733 -435 -58 -41 -109 -97 -148 -161
-22 -38 -98 -254 -233 -663 l-200 -607 -303 0 c-289 0 -303 -1 -322 -20 -27
-27 -26 -81 1 -106 20 -18 52 -19 791 -24 675 -4 772 -7 780 -20 7 -11 1 -36
-22 -88 l-33 -72 -1029 0 -1029 0 -30 67 c-49 109 -52 107 136 113 88 3 168 9
177 13 24 12 39 62 28 92 -15 40 -39 45 -215 45 -146 0 -170 -2 -205 -20 -60
-31 -93 -81 -98 -150 -4 -54 0 -68 47 -168 67 -145 82 -205 82 -327 0 -118
-22 -201 -82 -312 -129 -237 -190 -517 -169 -775 29 -352 174 -651 433 -894
l94 -88 -33 -70 c-75 -157 -93 -318 -43 -372 52 -55 37 -54 597 -54 510 0 520
0 546 21 34 27 36 77 3 107 -23 22 -24 22 -526 22 l-503 0 7 47 c8 58 40 144
72 201 l25 42 684 0 684 0 29 -45 c28 -44 64 -147 75 -212 l6 -33 -136 0 c-74
0 -143 -4 -153 -10 -10 -5 -24 -22 -30 -39 -10 -24 -10 -34 3 -59 8 -16 23
-32 31 -36 9 -3 85 -6 168 -6 168 0 201 9 241 63 41 55 18 211 -51 359 l-35
76 38 33 c229 192 393 460 462 753 22 97 26 134 26 291 1 263 -31 397 -155
651 -83 170 -104 250 -96 374 7 105 25 164 89 303 44 95 50 115 46 158 -7 64
-45 121 -100 148 -41 19 -61 21 -267 21 -174 0 -222 3 -219 13 3 6 80 237 172
513 l167 501 162 100 c89 55 255 158 370 228 222 136 240 152 240 226 0 38
-17 72 -100 202 -68 107 -127 130 -214 83z m118 -211 l42 -69 -32 -21 c-18
-12 -176 -110 -352 -217 -176 -108 -331 -208 -345 -223 -19 -20 -70 -162 -205
-573 l-181 -547 -101 -3 -101 -3 189 571 c103 314 201 594 216 622 15 28 46
66 68 86 46 40 735 452 750 448 5 -1 28 -33 52 -71z m-605 -2182 c-13 -85 -7
-254 11 -323 10 -36 51 -135 91 -220 106 -221 135 -329 143 -535 15 -395 -164
-773 -481 -1013 l-29 -22 -700 0 -700 0 -69 57 c-218 178 -370 437 -424 721
-10 55 -16 137 -16 222 1 216 39 364 154 594 76 152 99 239 100 376 0 58 -4
124 -10 148 l-10 42 974 0 974 0 -8 -47z" />
      </g>
    </svg>
  );
}