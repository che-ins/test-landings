import Link from "next/link";

export default function HubPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Хаб
      </h1>
      <p className="max-w-prose text-muted">
        Здесь появятся ссылки только на настроенные Embed-страницы. Пока
        доступен переход в Config.
      </p>
      <p>
        <Link href="/config">Открыть Config</Link>
      </p>
    </div>
  );
}
