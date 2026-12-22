// The two store links, as the brand's poster footer draws them: inverse pills, words only (no store marks until the
// real badges and links exist). TODO(launch): the real App Store and Google Play URLs. In the prototype they open the
// phone app, the nearest thing to installing it.
import { en } from "@arena/copy";
import s from "./site.module.css";

const STORES = [
  { key: "ios", label: en.site.getApp.appStore, href: "/phone/home" },
  { key: "android", label: en.site.getApp.googlePlay, href: "/phone/home" },
];

export function StoreLinks() {
  return (
    <ul className={s.stores}>
      {STORES.map((x) => (
        <li key={x.key}>
          <a className={s.store} href={x.href} target="_blank" rel="noopener">{x.label}</a>
        </li>
      ))}
    </ul>
  );
}
