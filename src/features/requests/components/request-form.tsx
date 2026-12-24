"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { LocationPicker } from "@/components/map";
import { PlaceField } from "@/components/place-field";
import { CategoryArt } from "@/components/category-art";
import { Button } from "@/components/ui/button";
import { Field, Select, Textarea } from "@/components/ui/field";
import { PageTitle } from "@/components/ui/states";
import { useCategories } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { nearestArea } from "@/lib/geo";
import { useLocation } from "@/lib/location";
import { useCreateRequest } from "../queries";
import { requestSchema } from "../schema";

export function RequestForm({ initialCategory }: { initialCategory: string }) {
  const router = useRouter();
  const { data: categories } = useCategories();
  const { place: savedPlace, setPlace } = useLocation();
  const create = useCreateRequest();
  const form = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: { category: initialCategory, description: "", images: [], place: savedPlace, radiusKm: 5 },
  });
  const { errors } = form.formState;
  const [place, radiusKm] = useWatch({ control: form.control, name: ["place", "radiusKm"] });

  const submit = form.handleSubmit(({ place: p, ...rest }) => {
    setPlace(p);
    create.mutate(
      { ...rest, lat: p.lat, lng: p.lng, address: p.label },
      { onSuccess: (r) => router.replace(`/yeu-cau/${r.id}`), onError: (e) => toast.error(errorMessage(e)) },
    );
  });

  return (
    <form noValidate onSubmit={submit} className="page max-w-3xl space-y-7 py-8">
      <PageTitle note="Thợ đang trực quanh bạn nhận được ngay và gửi báo giá trong 30 phút.">
        Đăng yêu cầu gấp
      </PageTitle>

      <fieldset aria-describedby={errors.category ? "category-error" : undefined}>
        <legend className="mb-2 font-semibold">Bạn cần thợ gì?</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {categories?.map((c) => (
            <label
              key={c.slug}
              className="relative flex cursor-pointer items-center gap-3 rounded-2xl border border-line p-3 font-medium hover:bg-mist has-checked:border-primary has-checked:bg-mist has-checked:ring-2 has-checked:ring-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary"
            >
              <input
                type="radio"
                value={c.slug}
                className="sr-only"
                aria-label={c.name}
                {...form.register("category")}
              />
              <CategoryArt slug={c.slug} className="size-11" iconClassName="size-6" />
              <span aria-hidden>{c.name}</span>
            </label>
          ))}
        </div>
        {errors.category && (
          <p id="category-error" role="alert" className="mt-2 text-sm font-medium text-danger">
            {errors.category.message}
          </p>
        )}
      </fieldset>

      <Field
        label="Chuyện gì đang xảy ra?"
        hint="Hỏng cái gì, từ lúc nào, bạn đang đứng ở đâu."
        error={errors.description?.message}
      >
        {(a) => (
          <Textarea
            {...a}
            {...form.register("description")}
            placeholder="Ví dụ: xe tay ga xẹp bánh sau, đang đứng trước cổng chợ"
          />
        )}
      </Field>

      <Controller
        control={form.control}
        name="images"
        render={({ field }) => (
          <ImageUpload
            label="Ảnh"
            hint="Không bắt buộc. Có ảnh thì thợ báo giá sát hơn."
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <div className="space-y-3">
        <p className="font-semibold">Vị trí của bạn</p>
        <Controller
          control={form.control}
          name="place"
          render={({ field }) => <PlaceField value={field.value} onChange={field.onChange} />}
        />
        <div className="h-64 overflow-hidden rounded-lg">
          <LocationPicker
            value={place}
            radiusKm={Number(radiusKm)}
            onChange={(p) => {
              const near = nearestArea(p);
              form.setValue("place", { ...p, label: `Điểm ghim gần ${near.name}, ${near.city}` });
            }}
          />
        </div>
      </div>

      <Field label="Báo cho thợ trong bán kính" error={errors.radiusKm?.message}>
        {(a) => (
          <Select {...a} {...form.register("radiusKm")}>
            {[2, 5, 10, 20].map((r) => (
              <option key={r} value={r}>
                {r} km
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Button
        type="submit"
        variant="urgent"
        size="lg"
        className="w-full"
        pending={create.isPending || create.isSuccess}
      >
        Đăng yêu cầu
      </Button>
    </form>
  );
}
