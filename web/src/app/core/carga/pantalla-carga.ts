import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { gsap } from 'gsap';

import { CargaService, PantallaDeCarga } from './carga.service';

/** Duración de la animación principal, en segundos. */
const DURACION = 1.25;
/** Duración de la animación de salida (0,1 s de desfase + 0,4 s). */
const DURACION_SALIDA = 0.5;

const FRASES = ['Validando tu sesión…', 'Preparando tu escenario…'];

/**
 * Pantalla completa con el logo de Pulso: las barras suben como un ecualizador,
 * dos anillos "laten" desde el logo, la palabra entra letra por letra, una
 * frase cambia a mitad de camino y una línea marca el avance. Dura 1,25 s.
 *
 * Lenguaje de movimiento: entradas con power3.out (suaves, sin rebote),
 * cascadas de menos de 0,5 s, salidas con easing .in y solo transform/opacity.
 */
@Component({
  selector: 'app-pantalla-carga',
  templateUrl: './pantalla-carga.html',
  styleUrl: './pantalla-carga.scss',
})
export class PantallaCarga implements PantallaDeCarga {
  private readonly raiz = viewChild.required<ElementRef<HTMLElement>>('raiz');

  protected readonly letras = 'pulso'.split('');
  protected readonly frase = signal(FRASES[0]);
  protected readonly visible = signal(false);

  private linea?: gsap.core.Timeline;

  constructor() {
    inject(CargaService).registrar(this);
    inject(DestroyRef).onDestroy(() => this.linea?.kill());
  }

  entrar(): Promise<void> {
    const raiz = this.raiz().nativeElement;
    const q = gsap.utils.selector(raiz);
    const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.linea?.kill();
    this.frase.set(FRASES[0]);
    this.visible.set(true);

    return new Promise((resolve) => {
      // El tiempo lo marca un temporizador, no la animación: GSAP avanza con
      // requestAnimationFrame, que el navegador pausa si la pestaña queda en
      // segundo plano, y el login no debe quedarse esperando por eso.
      setTimeout(resolve, DURACION * 1000);

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      this.linea = tl;

      // Estado inicial (fromTo/set para que repetir la animación siempre parta igual)
      tl.set(raiz, { autoAlpha: 1 })
        .set(q('.contenido'), { autoAlpha: 1, y: 0 })
        .set(q('.progreso-relleno'), { scaleX: 0, transformOrigin: '0% 50%' });

      if (sinMovimiento) {
        tl.fromTo(q('.contenido'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
          .call(() => this.frase.set(FRASES[1]), [], DURACION / 2)
          .to(q('.progreso-relleno'), { scaleX: 1, duration: DURACION, ease: 'none' }, 0);
        return;
      }

      tl
        // Fondo de la pantalla
        .fromTo(raiz, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' }, 0)
        // Barras del logo: suben como un ecualizador
        .fromTo(
          q('.barra-logo'),
          { scaleY: 0, transformOrigin: '50% 100%' },
          { scaleY: 1, duration: 0.45, stagger: 0.08 },
          0.05,
        )
        // Anillos de pulso que salen del logo
        .fromTo(
          q('.anillo'),
          { scale: 0.55, opacity: 0.55 },
          { scale: 2.3, opacity: 0, duration: 0.9, ease: 'power2.out', stagger: 0.35 },
          0.1,
        )
        // Palabra "pulso", letra por letra
        .fromTo(
          q('.letra'),
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.04 },
          0.25,
        )
        // Frase
        .fromTo(q('.frase'), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, 0.45)
        // Latido de las barras a mitad de camino
        .to(
          q('.barra-logo'),
          { scaleY: 1.22, duration: 0.16, ease: 'power2.out', stagger: 0.05, yoyo: true, repeat: 1 },
          0.62,
        )
        // Cambio de frase: sale la primera, entra la segunda
        .to(q('.frase'), { y: -6, opacity: 0, duration: 0.15, ease: 'power2.in' }, 0.66)
        .call(() => this.frase.set(FRASES[1]), [], 0.81)
        .fromTo(q('.frase'), { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.82)
        // Avance, de principio a fin
        .to(q('.progreso-relleno'), { scaleX: 1, duration: DURACION, ease: 'power1.inOut' }, 0);
    });
  }

  salir(): Promise<void> {
    const raiz = this.raiz().nativeElement;
    const q = gsap.utils.selector(raiz);

    return new Promise((resolve) => {
      this.linea?.kill();
      this.linea = gsap
        .timeline()
        .to(q('.contenido'), { y: -12, opacity: 0, duration: 0.25, ease: 'power2.in' }, 0)
        .to(raiz, { autoAlpha: 0, duration: 0.4, ease: 'power3.inOut' }, 0.1);
      // Igual que en la entrada: se oculta por temporizador aunque la animación esté pausada
      setTimeout(() => this.ocultar(resolve), DURACION_SALIDA * 1000);
    });
  }

  cancelar(): void {
    this.linea?.kill();
    this.ocultar();
  }

  private ocultar(listo?: () => void): void {
    this.linea?.kill();
    gsap.set(this.raiz().nativeElement, { autoAlpha: 0 });
    this.visible.set(false);
    listo?.();
  }
}
