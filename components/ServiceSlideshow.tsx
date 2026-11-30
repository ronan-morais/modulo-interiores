"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

export type Slide = {
  src: string;
  alt: string;
  tipo?: "pronto" | "execucao";
};

type Props = {
  slides: Slide[];
  /** Nome acessível do carrossel, ex. "Paredes de drywall" */
  label: string;
  /** Carrega a primeira imagem com prioridade (use só no primeiro bloco) */
  priority?: boolean;
};

const INTERVALO = 6500;

export function ServiceSlideshow({ slides, label, priority = false }: Props) {
  const [index, setIndex] = useState(0);
  const [pausado, setPausado] = useState(false);
  const toqueX = useRef<number | null>(null);
  const figuraRef = useRef<HTMLElement | null>(null);
  const [visivel, setVisivel] = useState(true);
  const total = slides.length;
  const atual = slides[index];

  const ir = useCallback(
    (destino: number) => {
      if (total === 0) return;
      setIndex(((destino % total) + total) % total);
    },
    [total],
  );

  // só anima o que está na tela: 8 blocos animando ao mesmo tempo é ruído
  useEffect(() => {
    const alvo = figuraRef.current;
    if (!alvo || typeof IntersectionObserver === "undefined") return;
    const observador = new IntersectionObserver(
      ([entrada]) => setVisivel(entrada.isIntersecting),
      { threshold: 0.25 },
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (total < 2 || pausado || !visivel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => setIndex((i) => (i + 1) % total), INTERVALO);
    return () => window.clearInterval(id);
  }, [pausado, total, visivel]);

  if (total === 0) return null;

  return (
    <figure
      ref={figuraRef}
      className="service-gallery"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocusCapture={() => setPausado(true)}
      onBlurCapture={() => setPausado(false)}
    >
      <div
        className="service-gallery-track"
        role="group"
        aria-roledescription="carrossel"
        aria-label={`${label}: fotos de obra pronta e em execução`}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            ir(index - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            ir(index + 1);
          }
        }}
        onTouchStart={(event) => {
          toqueX.current = event.touches[0]?.clientX ?? null;
          setPausado(true);
        }}
        onTouchEnd={(event) => {
          const inicio = toqueX.current;
          const fim = event.changedTouches[0]?.clientX ?? null;
          toqueX.current = null;
          setPausado(false);
          if (inicio === null || fim === null) return;
          const delta = fim - inicio;
          if (Math.abs(delta) > 40) ir(index + (delta < 0 ? 1 : -1));
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.src}
            className={i === index ? "service-gallery-slide is-active" : "service-gallery-slide"}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 720px) 92vw, (max-width: 980px) 92vw, 832px"
              priority={priority && i === 0}
              loading={priority && i === 0 ? undefined : "lazy"}
            />
          </div>
        ))}

        {total > 1 ? (
          <>
            <button
              type="button"
              className="service-gallery-btn is-prev"
              onClick={() => ir(index - 1)}
              aria-label="Foto anterior"
            >
              <Icon name="arrow-left" size={16} />
            </button>
            <button
              type="button"
              className="service-gallery-btn is-next"
              onClick={() => ir(index + 1)}
              aria-label="Próxima foto"
            >
              <Icon name="arrow-right" size={16} />
            </button>
          </>
        ) : null}
      </div>

      {total > 1 ? (
        <figcaption className="service-gallery-bar">
          <p className="service-gallery-count" aria-live="polite">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            <span className="service-gallery-tipo">
              {atual?.tipo === "execucao" ? "em execução" : "obra pronta"}
            </span>
          </p>

          <div className="service-gallery-dots" role="group" aria-label="Escolher foto">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                aria-current={i === index}
                aria-label={`Foto ${i + 1}`}
                className={i === index ? "service-gallery-dot is-active" : "service-gallery-dot"}
                onClick={() => ir(i)}
              />
            ))}
          </div>
        </figcaption>
      ) : null}
    </figure>
  );
}
