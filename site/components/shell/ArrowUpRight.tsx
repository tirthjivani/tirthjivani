import type { SVGProps } from "react";

// pixelarticons' free set has no plain diagonal arrow, so this draws one on
// its 24-cell grid: a solid head like its arrow-right's, and a staircase for
// the shaft, the way its external-link icon draws diagonals.
export function ArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M9 5h10v2H9zm2 2h8v2h-8zm2 2h6v2h-6zm2 2h4v2h-4zm2 2h2v2h-2zM11 11h2v2h-2zm-2 2h2v2H9zm-2 2h2v2H7zm-2 2h2v2H5z" />
    </svg>
  );
}
