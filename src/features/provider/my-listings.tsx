"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ImageUpload } from "@/components/image-upload";
import { ListingRow } from "@/components/provider-parts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useCategories, useListings } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { useSession } from "@/lib/session";
import type { Listing } from "@/lib/types";
import { useDeleteListing, useSaveListing } from "./queries";
import { listingSchema } from "./schema";

function ListingForm({ listing, onDone }: { listing?: Listing; onDone: () => void }) {
  const { data: categories } = useCategories();
  const save = useSaveListing(listing?.id);
  const form = useForm({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      title: listing?.title ?? "",
      category: listing?.category ?? "",
      description: listing?.description ?? "",
      priceFrom: listing?.priceFrom ?? "",
      priceTo: listing?.priceTo ?? "",
      travelFee: listing?.travelFee ?? "",
      images: listing?.images ?? [],
    },
  });
  const { errors } = form.formState;
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={form.handleSubmit((v) =>
        save.mutate(v, {
          onSuccess: () => {
            toast.success(listing ? "Đã lưu tin" : "Đã đăng tin");
            onDone();
          },
          onError: (e) => toast.error(errorMessage(e)),
        }),
      )}
    >
      <Field label="Tiêu đề" className="sm:col-span-2" error={errors.title?.message}>
        {(a) => <Input {...a} {...form.register("title")} placeholder="Vá xe máy tận nơi, có cả ban đêm" />}
      </Field>
      <Field label="Nghề" className="sm:col-span-2" error={errors.category?.message}>
        {(a) => (
          // key: danh mục tải xong sau khi form dựng thì chọn lại đúng giá trị
          <Select key={categories?.length} {...a} {...form.register("category")}>
            <option value="">Chọn nghề</option>
            {categories?.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Giá thấp nhất (₫)" error={errors.priceFrom?.message}>
        {(a) => <Input {...a} {...form.register("priceFrom")} inputMode="numeric" />}
      </Field>
      <Field label="Giá cao nhất (₫)" error={errors.priceTo?.message}>
        {(a) => <Input {...a} {...form.register("priceTo")} inputMode="numeric" />}
      </Field>
      <Field
        label="Phí tới nơi (₫)"
        hint="Để trống nếu miễn phí."
        className="sm:col-span-2"
        error={errors.travelFee?.message}
      >
        {(a) => <Input {...a} {...form.register("travelFee")} inputMode="numeric" />}
      </Field>
      <Field label="Mô tả" className="sm:col-span-2" error={errors.description?.message}>
        {(a) => <Textarea {...a} {...form.register("description")} />}
      </Field>
      <div className="sm:col-span-2">
        <Controller
          control={form.control}
          name="images"
          render={({ field }) => (
            <ImageUpload
              label="Ảnh"
              hint="Tối đa 4 ảnh. Ảnh đầu tiên là ảnh bìa."
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </div>
      <Button type="submit" size="lg" className="sm:col-span-2" pending={save.isPending}>
        {listing ? "Lưu tin" : "Đăng tin"}
      </Button>
    </form>
  );
}

export function MyListings() {
  const providerId = useSession((s) => s.user!.providerId);
  const listings = useListings({ providerId });
  const remove = useDeleteListing();
  const [editing, setEditing] = useState<Listing | "new" | null>(null);
  const add = (
    <Button onClick={() => setEditing("new")}>
      <Plus /> Đăng tin mới
    </Button>
  );
  return (
    <>
      <PageTitle action={listings.data?.length ? add : undefined}>Tin dịch vụ</PageTitle>
      {listings.isError ? (
        <LoadError error={listings.error} retry={() => void listings.refetch()} />
      ) : !listings.data ? (
        <ListSkeleton />
      ) : listings.data.length === 0 ? (
        <Empty title="Bạn chưa có tin nào" action={add}>
          Đăng tin kèm giá tham khảo để khách tìm thấy bạn dễ hơn.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {listings.data.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1 basis-72">
                <ListingRow listing={l} />
              </div>
              <div className="flex pb-3 sm:pb-0">
                <Button variant="ghost" size="sm" onClick={() => setEditing(l)} aria-label={`Sửa ${l.title}`}>
                  <Pencil /> Sửa
                </Button>
                <ConfirmDialog
                  title="Xoá tin này?"
                  description={`"${l.title}" sẽ không còn hiện với khách.`}
                  confirm="Xoá tin"
                  danger
                  onConfirm={() =>
                    remove
                      .mutateAsync(l.id)
                      .then(() => toast.success("Đã xoá tin"))
                      .catch((e) => toast.error(errorMessage(e)))
                  }
                  trigger={
                    <Button variant="ghost" size="sm" className="text-urgent" aria-label={`Xoá ${l.title}`}>
                      <Trash2 /> Xoá
                    </Button>
                  }
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent title={editing === "new" ? "Đăng tin mới" : "Sửa tin"}>
          <ListingForm listing={editing === "new" || !editing ? undefined : editing} onDone={() => setEditing(null)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
