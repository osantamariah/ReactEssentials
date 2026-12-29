import { ReactNode } from "react";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
};

export const EmptyState = ({
  icon,
  title,
  message,
  action,
}: EmptyStateProps) => {
  return (
    <div className="mt-24 text-center w-2/3 mx-auto">
      {icon && <div className="w-16 h-16 mx-auto mb-4">{icon}</div>}
      <h2 className="text-xl font-bold text-stone-500 my-4">{title}</h2>
      <p className="text-stone-400 mb-4">{message}</p>
      {action}
    </div>
  );
};
