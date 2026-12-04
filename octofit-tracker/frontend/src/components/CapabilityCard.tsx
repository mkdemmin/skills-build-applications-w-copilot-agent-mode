import { useEffect, useState, type ReactNode } from 'react';

type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; data: T };

type Props<T> = {
  title: string;
  description: string;
  loadData: () => Promise<T>;
  isEmpty: (data: T) => boolean;
  emptyMessage: string;
  renderData: (data: T) => ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  loadData,
  isEmpty,
  emptyMessage,
  renderData,
}: Props<T>) {
  const [state, setState] = useState<ResourceState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    loadData()
      .then((data) => {
        if (active) setState({ status: 'loaded', data });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
        setState({ status: 'error', message });
      });

    return () => {
      active = false;
    };
  }, [loadData]);

  return (
    <section className="card h-100" aria-labelledby="capability-title">
      <div className="card-body">
        <h2 id="capability-title" className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && (
          <p role="status" aria-live="polite">Loading {title.toLowerCase()}...</p>
        )}
        {state.status === 'error' && (
          <p role="alert">Unable to load {title.toLowerCase()}. {state.message}</p>
        )}
        {state.status === 'loaded' && (
          isEmpty(state.data) ? <p>{emptyMessage}</p> : renderData(state.data)
        )}
      </div>
    </section>
  );
}
