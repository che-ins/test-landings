import { type StorageLike } from "@/entities/landingsConfig";

export function createMemoryStorage(
  initial: Record<string, string> = {},
): StorageLike {
  const store = new Map(Object.entries(initial));

  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

export const SAFE_BANNER_HTML = `<a href="https://luke.cherehapa.ru/?partnerId=10443&srcsale=B">
    <img src="https://che-static-production.s3.amazonaws.com/banner_image/5fda9342905f1.jpg" alt="cherehapa"/>
</a>`;

export const SAFE_WIDGET_HTML = `<div id="che-smallWidget"></div>
<script
  data-che-options='{"partnerId":"20","marker":"qa1"}'
  src="https://staticluke.cherehapa.ru/widgets/smallWidget.min.js">
</script>`;
