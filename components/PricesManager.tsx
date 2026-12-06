"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Choice, Field, TextInput } from "@/components/ui";
import { mutate } from "@/lib/api-client";
import { priceCatalog, type ProcedureOption } from "@/lib/procedures";
import type { ProcedurePrice } from "@/lib/types";

export function PricesManager({ prices, procedures }: { prices: ProcedurePrice[]; procedures: ProcedureOption[] }) {
  const router = useRouter();
  const catalog = priceCatalog(procedures);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(catalog.map((item) => [item.code, String(prices.find((price) => price.code === item.code)?.price ?? 0)])),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const [jaw, setJaw] = useState(false);
  const [notes, setNotes] = useState(false);
  const [price, setPrice] = useState("");
  const [priceOne, setPriceOne] = useState("");
  const [priceBoth, setPriceBoth] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await mutate(
        "/api/prices",
        "POST",
        catalog.map((item) => ({ code: item.code, price: Number(values[item.code]) || 0 })),
      );
      setMessage("تم حفظ أسعار الإجراءات.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذر حفظ الأسعار");
    } finally {
      setBusy(false);
    }
  }

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setAdding(true);
    setAddError("");
    setMessage("");
    try {
      await mutate("/api/procedures", "POST", {
        label,
        jaw,
        notes,
        price: Number(price) || 0,
        priceOne: Number(priceOne) || 0,
        priceBoth: Number(priceBoth) || 0,
      });
      setLabel("");
      setJaw(false);
      setNotes(false);
      setPrice("");
      setPriceOne("");
      setPriceBoth("");
      setMessage("تمت إضافة الإجراء ويظهر الآن في سجل الزيارة.");
      router.refresh();
    } catch (reason) {
      setAddError(reason instanceof Error ? reason.message : "تعذر إضافة الإجراء");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="space-y-4 rounded-[1.75rem] border border-white bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">إضافة إجراء</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="اسم الإجراء" required>
            <TextInput value={label} maxLength={80} required onChange={(event) => setLabel(event.target.value)} />
          </Field>
          {jaw ? (
            <>
              <Field label="سعر فك واحد">
                <TextInput dir="ltr" className="text-right" inputMode="decimal" value={priceOne} onChange={(event) => setPriceOne(event.target.value)} />
              </Field>
              <Field label="سعر فكين">
                <TextInput dir="ltr" className="text-right" inputMode="decimal" value={priceBoth} onChange={(event) => setPriceBoth(event.target.value)} />
              </Field>
            </>
          ) : (
            <Field label="السعر">
              <TextInput dir="ltr" className="text-right" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} />
            </Field>
          )}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Choice checked={jaw} label="يحتاج اختيار فك واحد أو فكين" onChange={() => setJaw((current) => !current)} />
          <Choice checked={notes} label="لا يُحفظ دون ملاحظات" onChange={() => setNotes((current) => !current)} />
        </div>
        {addError ? <p className="text-sm font-bold text-rose-700">{addError}</p> : null}
        <Button type="submit" disabled={adding}>{adding ? "جارٍ الإضافة..." : "إضافة الإجراء"}</Button>
      </form>
      <form onSubmit={save} className="space-y-4 rounded-[1.75rem] border border-white bg-white p-5 shadow-sm">
        <h2 className="text-lg font-extrabold">أسعار الإجراءات</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {catalog.map((item) => (
            <Field key={item.code} label={item.label}>
              <TextInput
                dir="ltr"
                className="text-right"
                inputMode="decimal"
                value={values[item.code] ?? "0"}
                onChange={(event) => setValues({ ...values, [item.code]: event.target.value })}
              />
            </Field>
          ))}
        </div>
        {message ? <p className="text-sm font-bold text-sage-800">{message}</p> : null}
        {error ? <p className="text-sm font-bold text-rose-700">{error}</p> : null}
        <Button type="submit" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ الأسعار"}</Button>
      </form>
    </div>
  );
}
