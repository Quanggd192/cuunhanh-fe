"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { errorMessage } from "@/lib/api-client";
import { IS_MOCK } from "@/lib/config";
import { homeFor, useSession } from "@/lib/session";
import { useNow } from "@/lib/use-now";
import { safeNextPath } from "@/lib/utils";
import { useRequestOtp, useVerifyOtp } from "./queries";
import { codeSchema, phoneSchema } from "./schema";

const DEMO = [
  ["0900000001", "Khách hàng", "đăng yêu cầu, chọn báo giá"],
  ["0900000002", "Thợ", "bật trực, báo giá, quản lý ví"],
  ["0900000003", "Quản trị", "duyệt thợ, xử lý báo cáo"],
];
const RESEND_MS = 60_000;

export function LoginView() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const user = useSession((s) => s.user);
  const [sent, setSent] = useState<{ phone: string; at: number } | null>(null);
  const requestOtp = useRequestOtp();

  // Vừa đăng nhập xong, hoặc mở trang này khi đã có phiên.
  useEffect(() => {
    if (user) router.replace(safeNextPath(next, homeFor(user)));
  }, [user, next, router]);

  const send = (phone: string) =>
    requestOtp.mutate(phone, {
      onSuccess: () => setSent({ phone, at: Date.now() }),
      onError: (e) => toast.error(errorMessage(e)),
    });

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <h1 className="sign-type text-3xl text-primary">{sent ? "Nhập mã OTP" : "Đăng nhập"}</h1>
      {sent ? (
        <CodeStep
          phone={sent.phone}
          sentAt={sent.at}
          resending={requestOtp.isPending}
          onResend={() => send(sent.phone)}
          onBack={() => setSent(null)}
        />
      ) : (
        <PhoneStep pending={requestOtp.isPending} onSubmit={send} />
      )}
      {IS_MOCK && !sent && (
        <section className="mt-8 rounded-lg bg-mist p-4">
          <h2 className="font-bold">Tài khoản dùng thử</h2>
          <p className="mt-1 text-sm text-muted">
            Đang chạy với dữ liệu mẫu, mã OTP luôn là 123456. Mở hai tab để đóng cả vai khách lẫn vai thợ.
          </p>
          <ul className="mt-3 space-y-2">
            {DEMO.map(([phone, label, hint]) => (
              <li key={phone}>
                <button
                  type="button"
                  onClick={() => send(phone)}
                  disabled={requestOtp.isPending}
                  className="w-full rounded-lg bg-white px-3 py-2.5 text-left hover:bg-line"
                >
                  <b>{label}</b> <span className="text-muted">{hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function PhoneStep({ pending, onSubmit }: { pending: boolean; onSubmit: (phone: string) => void }) {
  const form = useForm({ resolver: zodResolver(phoneSchema), defaultValues: { phone: "" } });
  return (
    <form noValidate className="mt-5 space-y-5" onSubmit={form.handleSubmit((v) => onSubmit(v.phone))}>
      <Field
        label="Số điện thoại"
        hint="Chưa có tài khoản cũng nhập ở đây, hệ thống sẽ tạo mới."
        error={form.formState.errors.phone?.message}
      >
        {(a) => <Input {...a} {...form.register("phone")} type="tel" autoComplete="tel" inputMode="tel" autoFocus />}
      </Field>
      <Button type="submit" size="lg" className="w-full" pending={pending}>
        Gửi mã OTP
      </Button>
    </form>
  );
}

function CodeStep({
  phone,
  sentAt,
  resending,
  onResend,
  onBack,
}: {
  phone: string;
  sentAt: number;
  resending: boolean;
  onResend: () => void;
  onBack: () => void;
}) {
  const verify = useVerifyOtp();
  const form = useForm({ resolver: zodResolver(codeSchema), defaultValues: { code: "" } });
  const wait = Math.ceil((sentAt + RESEND_MS - useNow()) / 1000);
  return (
    <form
      noValidate
      className="mt-5 space-y-5"
      onSubmit={form.handleSubmit(({ code }) =>
        verify.mutate({ phone, code }, { onError: (e) => form.setError("code", { message: errorMessage(e) }) }),
      )}
    >
      <p>
        Mã đã gửi tới số <b>{phone}</b>.
      </p>
      <Field
        label="Mã OTP"
        hint={IS_MOCK ? "Bản dùng thử: nhập 123456." : undefined}
        error={form.formState.errors.code?.message}
      >
        {(a) => (
          <Input
            {...a}
            {...form.register("code")}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            className="h-14 text-2xl tracking-[0.3em]"
          />
        )}
      </Field>
      <Button type="submit" size="lg" className="w-full" pending={verify.isPending || verify.isSuccess}>
        Đăng nhập
      </Button>
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}>
          Đổi số khác
        </Button>
        <Button variant="ghost" size="sm" disabled={wait > 0} pending={resending} onClick={onResend}>
          {wait > 0 ? `Gửi lại sau ${wait} giây` : "Gửi lại mã"}
        </Button>
      </div>
    </form>
  );
}
