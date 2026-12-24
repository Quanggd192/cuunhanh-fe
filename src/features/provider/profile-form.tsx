"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ImageUpload } from "@/components/image-upload";
import { LocationPicker } from "@/components/map";
import { PlaceField } from "@/components/place-field";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useRegisterProvider } from "@/features/auth/queries";
import { useCategories } from "@/features/catalog/queries";
import { errorMessage } from "@/lib/api-client";
import { nearestArea } from "@/lib/geo";
import { useLocation } from "@/lib/location";
import { useSession } from "@/lib/session";
import type { ProviderMe } from "@/lib/types";
import { useMyProvider, useUpdateProfile } from "./queries";
import { profileSchema } from "./schema";

export function ProfileForm() {
  const isProvider = useSession((s) => s.user?.role === "provider");
  const me = useMyProvider(isProvider);
  if (!isProvider) return <Form />;
  if (me.data) return <Form key={me.data.id} me={me.data} />;
  return me.isError ? <LoadError error={me.error} retry={() => void me.refetch()} /> : <ListSkeleton />;
}

function Form({ me }: { me?: ProviderMe }) {
  const router = useRouter();
  const saved = useLocation((s) => s.place);
  const { data: categories } = useCategories();
  const update = useUpdateProfile();
  const register = useRegisterProvider();
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: me?.name ?? "",
      bio: me?.bio ?? "",
      categories: me?.categories ?? [],
      place: me ? { lat: me.lat, lng: me.lng, label: me.area } : saved,
      radiusKm: me?.radiusKm ?? 5,
      documents: me?.documents ?? [],
    },
  });
  const { errors } = form.formState;
  const [place, radiusKm] = useWatch({ control: form.control, name: ["place", "radiusKm"] });

  const submit = form.handleSubmit(({ place: p, ...rest }) => {
    const body = { ...rest, lat: p.lat, lng: p.lng, area: p.label };
    const onError = (e: unknown) => void toast.error(errorMessage(e));
    if (me) update.mutate(body, { onSuccess: () => toast.success("Đã lưu hồ sơ"), onError });
    // Đổi vai xong form này bị gỡ khỏi trang, callback của mutate() sẽ không chạy nên phải dùng promise.
    else
      register
        .mutateAsync(body)
        .then(() => {
          toast.success("Đã gửi hồ sơ, đang chờ duyệt");
          router.push("/tho/bang-dieu-khien");
        })
        .catch(onError);
  });

  return (
    <form noValidate onSubmit={submit} className="max-w-3xl space-y-7">
      <PageTitle note={me ? undefined : "Điền một lần. Quản trị viên duyệt xong là bạn bật trực và nhận việc được."}>
        {me ? "Hồ sơ thợ" : "Đăng ký làm thợ"}
      </PageTitle>
      <Field label="Tên hiển thị" error={errors.name?.message}>
        {(a) => <Input {...a} {...form.register("name")} autoComplete="name" />}
      </Field>
      <Field label="Giới thiệu" hint="Kinh nghiệm, giờ làm, cách tính giá." error={errors.bio?.message}>
        {(a) => <Textarea {...a} {...form.register("bio")} />}
      </Field>
      <fieldset>
        <legend className="mb-2 font-semibold">Nghề của bạn</legend>
        <div className="flex flex-wrap gap-2">
          {categories?.map((c) => (
            <label
              key={c.slug}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-mist px-3 font-medium has-checked:bg-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input type="checkbox" value={c.slug} className="size-4 accent-white" {...form.register("categories")} />
              {c.name}
            </label>
          ))}
        </div>
        {errors.categories && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {errors.categories.message}
          </p>
        )}
      </fieldset>
      <div className="space-y-3">
        <p className="font-semibold">Khu vực phục vụ</p>
        <Controller
          control={form.control}
          name="place"
          render={({ field }) => <PlaceField value={field.value} onChange={field.onChange} />}
        />
        <Controller
          control={form.control}
          name="radiusKm"
          render={({ field }) => (
            <label className="block">
              <span>
                Đi xa tối đa <b>{field.value} km</b>
              </span>
              <input
                type="range"
                min={1}
                max={20}
                value={field.value}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className="mt-1 h-8 w-full accent-primary"
              />
            </label>
          )}
        />
        <div className="h-72 overflow-hidden rounded-lg">
          <LocationPicker
            value={place}
            radiusKm={radiusKm}
            onChange={(p) => {
              const near = nearestArea(p);
              form.setValue("place", { ...p, label: `${near.name}, ${near.city}` });
            }}
          />
        </div>
      </div>
      <Controller
        control={form.control}
        name="documents"
        render={({ field }) => (
          <ImageUpload
            label="Giấy tờ xác minh"
            hint="Ảnh CCCD hoặc chứng chỉ nghề. Chỉ quản trị viên xem được."
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Button type="submit" size="lg" className="w-full sm:w-auto" pending={update.isPending || register.isPending}>
        {me ? "Lưu hồ sơ" : "Gửi hồ sơ"}
      </Button>
    </form>
  );
}
