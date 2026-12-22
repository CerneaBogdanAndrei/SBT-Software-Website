import { SitePage } from "@/components/layout/site-page";
import { pages, type PageId } from "@/config/pages";
import { getLegalDocument } from "@/lib/content/collections";
import { MdxContent } from "@/lib/content/render-mdx";
import { formatDate } from "@/lib/format-date";

export function LegalPage({ id }: { id: PageId }) {
  const document = getLegalDocument(id);
  return (
    <SitePage page={id} breadcrumbTone="light">
      <article className="container-site pt-8 pb-20 lg:pt-14">
        <h1 className="display-2">{pages[id].name}</h1>
        <p className="mt-4 text-grey-700">
          Actualizat la <time dateTime={document.updatedAt}>{formatDate(document.updatedAt)}</time>
        </p>
        <div className="mt-8 max-w-[68ch]">
          <MdxContent source={document.body} />
        </div>
      </article>
    </SitePage>
  );
}
