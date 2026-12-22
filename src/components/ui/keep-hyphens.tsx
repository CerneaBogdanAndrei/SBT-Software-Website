import { cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

const hyphenated = /(\S*[^\s-]-[^\s-]\S*)/;

const longestKeptWord = 22;

export function keepHyphens(node: ReactNode): ReactNode {
  if (typeof node === "string") {
    if (!hyphenated.test(node)) return node;
    return node.split(hyphenated).map((part, index) =>
      index % 2 === 1 && part.length <= longestKeptWord ? (
        <span key={index} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      ),
    );
  }
  if (Array.isArray(node)) {
    return node.map((child, index) => <Fragment key={index}>{keepHyphens(child)}</Fragment>);
  }
  if (isValidElement(node) && typeof node.type === "string") {
    const element = node as ReactElement<{ children?: ReactNode }>;
    if (element.props.children === undefined) return node;
    return cloneElement(element, undefined, keepHyphens(element.props.children));
  }
  return node;
}

export function Keep({ children }: { children: ReactNode }) {
  return <>{keepHyphens(children)}</>;
}
