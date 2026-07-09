import { ArrowLeft, Wrench } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";

interface PagePlaceholderProps {
  title: string;
  description?: string;
  module?: string;
}

export default function PagePlaceholder({
  title,
  description,
  module,
}: PagePlaceholderProps) {
  const navigate = useNavigate();
  useSEO({ title, description, noIndex: true });

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
        <Wrench className="h-7 w-7 text-primary" />
      </div>
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      {description && (
        <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      )}
      {module && (
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          Coming in {module}
        </span>
      )}
      <button
        onClick={() => navigate(-1)}
        className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Go back
      </button>
    </div>
  );
}
