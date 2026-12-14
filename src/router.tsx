import { createRouter, ErrorComponent, type ErrorComponentProps } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: RouteError,
    defaultPreload: "intent",
    scrollRestoration: true,
  });
}

function RouteError({ error }: ErrorComponentProps) {
  const moduleFailure = /failed to fetch dynamically imported module|importing a module script failed|error loading dynamically imported module|unable to preload css/i.test(error?.message);

  if (!moduleFailure) return <ErrorComponent error={error} />;
  return (
    <div role="alert" lang="ar" dir="rtl" className="mx-auto max-w-lg px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">تعذّر تحميل الصفحة</h1>
      <p className="my-4">تحقّق من اتصالك بالإنترنت ثم حاول مرة أخرى.</p>
      <button className="rounded-full bg-brand-600 px-6 py-3 text-on-brand" onClick={() => location.reload()}>
        إعادة المحاولة
      </button>
    </div>
  );
}
