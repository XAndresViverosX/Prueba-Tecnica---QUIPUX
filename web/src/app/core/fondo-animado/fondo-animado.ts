import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { gsap } from 'gsap';

/** Ancho y alto del lienzo SVG; se escala para cubrir la pantalla. */
const ANCHO = 1440;
const ALTO = 900;

const BARRAS = 44;
const ANCHO_BARRA = 18;
const SEPARACION = (ANCHO + 200) / BARRAS;

interface Barra {
  x: number;
  alto: number;
}

interface Onda {
  base: number;
  amplitud: number;
  frecuencia: number;
  velocidad: number;
  fase: number;
}

const ONDAS: Onda[] = [
  { base: 0.42, amplitud: 46, frecuencia: 0.0062, velocidad: 0.55, fase: 0 },
  { base: 0.5, amplitud: 30, frecuencia: 0.0094, velocidad: -0.8, fase: 2.1 },
];

/**
 * Fondo de la app: un ecualizador de barras inclinadas (la forma del logo) que
 * "late" al pie de la pantalla, dos ondas de sonido que viajan por el centro y
 * tres barras grandes del logo que flotan despacio. Todo con GSAP, muy tenue y
 * detrás del contenido. Con "reducir movimiento" se queda quieto.
 */
@Component({
  selector: 'app-fondo-animado',
  template: `
    <svg #lienzo class="fondo" [attr.viewBox]="'0 0 ' + ancho + ' ' + alto"
         preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <!-- Barras grandes del logo, flotando -->
      <g class="flotantes">
        <path class="flotante" d="M150 560 270 270h140L290 560Z" />
        <path class="flotante" d="M1080 380 1240 0h140l-160 380Z" />
        <path class="flotante" d="M620 900 700 720h150l-80 180Z" />
      </g>

      <!-- Ondas -->
      @for (onda of ondas; track $index) {
        <path class="onda" [class.onda-secundaria]="$index > 0" />
      }

      <!-- Ecualizador -->
      <g class="ecualizador" [attr.transform]="'translate(0 ' + alto + ')'">
        @for (barra of barras; track $index) {
          <g [attr.transform]="'translate(' + barra.x + ' 0) skewX(-22)'">
            <rect class="barra" [attr.width]="anchoBarra" [attr.y]="-barra.alto" [attr.height]="barra.alto" />
          </g>
        }
      </g>
    </svg>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      overflow: hidden;
    }

    .fondo {
      width: 100%;
      height: 100%;
      opacity: var(--fondo-animado-opacidad);
      transition: opacity 0.6s ease;
    }

    .barra {
      fill: var(--color-acento);
    }

    .flotante {
      fill: var(--color-acento);
      opacity: 0.35;
    }

    .onda {
      fill: none;
      stroke: var(--color-acento);
      stroke-width: 2;
      stroke-linecap: round;
    }

    .onda-secundaria {
      stroke-width: 1.25;
      opacity: 0.6;
    }
  `,
})
export class FondoAnimado {
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly anchoBarra = ANCHO_BARRA;
  protected readonly ondas = ONDAS;
  protected readonly barras: Barra[] = Array.from({ length: BARRAS }, (_, i) => ({
    x: i * SEPARACION,
    // Más altas hacia el centro, como un espectro
    alto: 90 + Math.sin((i / (BARRAS - 1)) * Math.PI) * 170,
  }));

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof window.matchMedia !== 'function') {
        return; // entornos sin navegador real (por ejemplo, jsdom en los tests)
      }
      const svg = this.lienzo().nativeElement;
      const medios = gsap.matchMedia();

      medios.add(
        { animar: '(prefers-reduced-motion: no-preference)', quieto: '(prefers-reduced-motion: reduce)' },
        (contexto) => {
          const { animar } = contexto.conditions as { animar: boolean };
          const barras = svg.querySelectorAll<SVGRectElement>('.barra');
          const ondas = svg.querySelectorAll<SVGPathElement>('.onda');

          if (!animar) {
            // Estático: alturas variadas y ondas dibujadas una vez
            barras.forEach((barra) =>
              gsap.set(barra, { scaleY: gsap.utils.random(0.25, 1), transformOrigin: '50% 100%' }),
            );
            this.dibujarOndas(ondas, 0);
            return;
          }

          // Ecualizador: cada barra sube y baja a su propio ritmo
          barras.forEach((barra) => {
            gsap.fromTo(
              barra,
              { scaleY: gsap.utils.random(0.15, 0.5), transformOrigin: '50% 100%' },
              {
                scaleY: () => gsap.utils.random(0.55, 1.15),
                duration: () => gsap.utils.random(0.9, 2.2),
                ease: 'sine.inOut',
                repeat: -1,
                yoyo: true,
                repeatRefresh: true,
                delay: gsap.utils.random(0, 1.5),
              },
            );
          });

          // "Latido": cada tantos segundos todo el ecualizador da un pulso
          gsap.to(svg.querySelector('.ecualizador'), {
            scaleY: 1.12,
            transformOrigin: '50% 100%',
            duration: 0.35,
            ease: 'power2.out',
            repeat: -1,
            yoyo: true,
            repeatDelay: 2.4,
          });

          // Barras grandes del logo flotando
          svg.querySelectorAll<SVGPathElement>('.flotante').forEach((figura, i) => {
            gsap.to(figura, {
              x: gsap.utils.random(-60, 60),
              y: gsap.utils.random(-50, 50),
              rotation: gsap.utils.random(-6, 6),
              transformOrigin: '50% 50%',
              duration: gsap.utils.random(9, 14),
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
              delay: i * 1.3,
            });
          });

          // Ondas: se redibujan en cada cuadro
          const tic = (tiempo: number) => this.dibujarOndas(ondas, tiempo);
          gsap.ticker.add(tic);
          return () => gsap.ticker.remove(tic);
        },
      );

      destroyRef.onDestroy(() => medios.revert());
    });
  }

  /** Senoide con la amplitud atenuada hacia los bordes. */
  private dibujarOndas(caminos: NodeListOf<SVGPathElement>, tiempo: number): void {
    caminos.forEach((camino, i) => {
      const { base, amplitud, frecuencia, velocidad, fase } = ONDAS[i];
      const y0 = ALTO * base;
      let d = '';
      for (let x = 0; x <= ANCHO; x += 16) {
        const envolvente = Math.sin((x / ANCHO) * Math.PI);
        const y = y0 + Math.sin(x * frecuencia + tiempo * velocidad + fase) * amplitud * envolvente;
        d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`;
      }
      camino.setAttribute('d', d);
    });
  }
}
