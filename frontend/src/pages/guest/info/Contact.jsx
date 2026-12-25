import { MailOpen, Phone } from "lucide-react";

const Contact = () => {
  return (
    <main className="relative overflow-hidden bg-white text-zinc-900">
      {/* Subtle radial glow behind cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-[420px] max-w-4xl -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(219,234,254,0.65)_0%,rgba(255,255,255,0)_70%)] blur-2xl"
      />

      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-600 sm:text-[13px]">
            Hỗ trợ
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl">
            Liên hệ hỗ trợ
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-zinc-600 sm:text-base">
            Gọi tổng đài chăm sóc khách hàng 1900 1234 để được phục vụ 365 ngày/năm từ 7:00 đến
            22:00.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-8">
          <div className="rounded-2xl bg-white p-2 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 px-8 py-12 text-center">
              <MailOpen className="size-9 text-zinc-800" strokeWidth={1.6} />
              <h2 className="mt-5 text-xl font-bold text-zinc-950">Email</h2>
              <p className="mt-2 text-[15px] text-zinc-600">support@rentify.vn</p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-2 shadow-[0_12px_40px_rgba(15,23,42,0.06)]">
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 px-8 py-12 text-center">
              <Phone className="size-9 text-zinc-800" strokeWidth={1.6} />
              <h2 className="mt-5 text-xl font-bold text-zinc-950">Đường dây nóng</h2>
              <p className="mt-2 text-[15px] text-zinc-600">1900 1234</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Contact;
