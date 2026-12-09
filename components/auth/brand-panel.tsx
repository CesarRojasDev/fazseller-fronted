
import Image from "next/image";

export function BrandPanel() {
  return (
    <aside
      className="
        relative hidden lg:flex lg:flex-col
        overflow-hidden isolate
        rounded-[22px]
        bg-[#00051B] text-white
        p-8 xl:p-10
        select-none
      "
    >
      {/* Fondo oscuro con iluminación azul */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `
            radial-gradient(
              ellipse at 50% 85%,
              rgba(19, 19, 242, 0.38) 0%,
              rgba(19, 19, 242, 0.12) 35%,
              transparent 65%
            ),
            radial-gradient(
              ellipse at 100% 0%,
              rgba(4, 16, 111, 0.65) 0%,
              transparent 55%
            ),
            linear-gradient(
              145deg,
              #04106F 0%,
              #00051B 48%,
              #000310 100%
            )
          `,
        }}
      />

      {/* Cuadrícula sutil */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.22]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(143, 155, 255, 0.16) 1px, transparent 1px),
            linear-gradient(90deg, rgba(143, 155, 255, 0.16) 1px, transparent 1px)
          `,
          backgroundSize: "36px 36px",
          maskImage:
            "radial-gradient(ellipse at center, black 20%, transparent 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 20%, transparent 85%)",
        }}
      />

      {/* Resplandor superior */}
      <div
        className="absolute -top-32 -right-32 -z-10 h-80 w-80 rounded-full blur-[100px]"
        style={{
          background: "rgba(19, 19, 242, 0.20)",
        }}
      />

      {/* Mensaje principal */}
      <div className="relative z-10 mt-4 text-center xl:mt-6">
        <h2
          className="
            text-3xl xl:text-[36px]
            font-bold leading-tight tracking-tight
            text-white
          "
        >
          Simplifica tu gestión.{" "}
          <span
            className="
              bg-gradient-to-r
              from-[#7886FF] via-[#A5AEFF] to-[#D5DAFF]
              bg-clip-text text-transparent
            "
          >
            Impulsa tus ventas.
          </span>
        </h2>

        <p
          className="
            mx-auto mt-3 max-w-sm
            text-sm xl:text-[15px]
            leading-relaxed text-[#C5CCED]/75
          "
        >
          Organiza tus productos y optimiza la gestión de tu negocio
          desde un solo lugar.
        </p>
      </div>

      {/* Personaje */}
      <div
        className="
          relative mt-2 flex min-h-[340px]
          flex-1 items-end justify-center
        "
      >
        {/* Iluminación detrás del personaje */}
        <div
          className="
            absolute bottom-4
            h-64 w-72 rounded-full
            bg-[#1313F2]/35 blur-[85px]
          "
        />

        <Image
          src="/images/things3.png"
          alt="Personaje de FazSeller"
          width={700}
          height={700}
          priority
          sizes="(min-width: 1280px) 520px, 440px"
          className="
            relative z-10
            h-[340px] w-auto max-w-full
            object-contain object-bottom
            drop-shadow-[0_15px_30px_rgba(19,19,242,0.25)]
            transition-transform duration-500
            hover:-translate-y-2
            xl:h-[440px]
          "
        />
      </div>

      {/* Footer */}
      <div
        className="
          relative z-10 flex items-center
          justify-between pt-3
          text-[10px] xl:text-[11px]
          font-semibold tracking-wider
          text-[#AAB5E8]/55
        "
      >
        <span>GESTIÓN INTELIGENTE PARA VENDEDORES</span>

        <span
          className="
            h-1.5 w-1.5 rounded-full
            bg-[#7886FF]
            shadow-[0_0_10px_rgba(120,134,255,0.9)]
          "
        />
      </div>
    </aside>
  );
}