// /website/help/players/ and /website/help/owners/: the title, then one group's guides as cards, in the order the copy gives them.
import Link from "next/link";
import { site } from "@arena/copy";
import { Icon } from "@arena/ui-web";
import { LabelRoll, TextReveal } from "@/features/site/motion";
import { Breadcrumb } from "./Breadcrumb";
import { GuideCards } from "./GuideCard";
import { groupGuides, groupInfo, otherGroup, guidesOf, type GroupId } from "./data";
import c from "./help.module.css";

export function GroupList({ group }: { group: GroupId }) {
  const info = groupInfo(group);
  const other = groupInfo(otherGroup(group));
  const t = site.help.guide;
  return (
    <div className={c.page}>
      <header className={c.railHead}>
        <Breadcrumb trail={[{ label: site.help.breadcrumb.root, href: site.links.help }, { label: info.title }]} />
        <TextReveal as="h1" lines={[info.title]} className={c.titleXl} />
        <p className={c.lede}>{info.line}</p>
        <div className={c.metaRow}>
          <p className={c.meta}>{t.guideCount(guidesOf(group).length)}</p>
          <Link href={other.url} className={c.back}>
            <LabelRoll>{other.title}</LabelRoll>
            <Icon name="chevron" size={16} />
          </Link>
        </div>
      </header>
      <GuideCards guides={groupGuides(group)} as="h2" />
    </div>
  );
}
