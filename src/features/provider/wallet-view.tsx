"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { errorMessage } from "@/lib/api-client";
import { formatVnd, parseVnd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useTopup, useWallet } from "./queries";

const PRESETS = ["50000", "100000", "200000", "500000"];

export function WalletView() {
  const wallet = useWallet();
  const topup = useTopup();
  const [amount, setAmount] = useState("100000");
  const valid = amount !== "" && BigInt(amount) >= BigInt(10_000) && BigInt(amount) <= BigInt(10_000_000);
  const w = wallet.data;
  if (!w)
    return wallet.isError ? <LoadError error={wallet.error} retry={() => void wallet.refetch()} /> : <ListSkeleton />;
  return (
    <>
      <PageTitle>Ví</PageTitle>
      <div className="grid gap-10 lg:grid-cols-[20rem_1fr]">
        <div>
          <p className="text-muted">Số dư</p>
          <p data-testid="balance" className="text-4xl font-bold tabular-nums">
            {formatVnd(w.balance)}
          </p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (valid)
                topup.mutate(amount, {
                  onSuccess: () => toast.success(`Đã nạp ${formatVnd(amount)}`),
                  onError: (err) => toast.error(errorMessage(err)),
                });
            }}
          >
            <Field
              label="Số tiền nạp (₫)"
              hint="Nạp giả lập, không trừ tiền thật."
              error={amount !== "" && !valid ? "Nhập từ 10.000 ₫ đến 10.000.000 ₫" : undefined}
            >
              {(a) => (
                <Input
                  {...a}
                  inputMode="numeric"
                  value={amount && formatVnd(amount).replace(/\s*₫/, "")}
                  onChange={(e) => setAmount(parseVnd(e.target.value))}
                />
              )}
            </Field>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={amount === v}
                  onClick={() => setAmount(v)}
                  className="min-h-11 rounded-lg bg-mist font-semibold aria-pressed:bg-primary aria-pressed:text-white"
                >
                  {formatVnd(v)}
                </button>
              ))}
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={!valid} pending={topup.isPending}>
              Nạp tiền
            </Button>
          </form>
        </div>
        <section>
          <h2 className="mb-2 text-xl font-semibold">Lịch sử giao dịch</h2>
          {w.transactions.length === 0 ? (
            <p className="text-muted">Chưa có giao dịch nào.</p>
          ) : (
            <table className="w-full border-y border-line">
              <thead className="text-left text-sm text-muted">
                <tr>
                  <th className="py-2 font-medium">Giao dịch</th>
                  <th className="py-2 text-right font-medium">Số tiền</th>
                  <th className="hidden py-2 text-right font-medium sm:table-cell">Số dư sau</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {w.transactions.map((t) => {
                  const plus = !t.amount.startsWith("-");
                  return (
                    <tr key={t.id}>
                      <td className="py-3 pr-3">
                        <span className="font-semibold">{t.note}</span>
                        <span className="block text-sm text-muted">
                          {new Date(t.createdAt).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}
                        </span>
                      </td>
                      <td
                        className={cn("py-3 text-right font-bold whitespace-nowrap tabular-nums", plus && "text-duty")}
                      >
                        {plus && "+"}
                        {formatVnd(t.amount)}
                      </td>
                      <td className="hidden py-3 text-right whitespace-nowrap text-muted tabular-nums sm:table-cell">
                        {formatVnd(t.balanceAfter)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
