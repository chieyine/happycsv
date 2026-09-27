'use client';
import { Children, cloneElement, isValidElement, useId, type HTMLAttributes, type ReactNode } from 'react';

/** Keeps the visible setting label and its native control connected, including nested layout wrappers. */
export default function Field({ label, labelClassName, children, ...props }: HTMLAttributes<HTMLDivElement> & { label: ReactNode; labelClassName?: string }) {
  const id = useId();
  const connect = (nodes: ReactNode): ReactNode => Children.map(nodes, child => {
    if (!isValidElement<{ id?: string; children?: ReactNode }>(child)) return child;
    if (child.type === 'input' || child.type === 'select' || child.type === 'textarea') return cloneElement(child, { id });
    return child.props.children ? cloneElement(child, { children: connect(child.props.children) }) : child;
  });
  return <div {...props}><label htmlFor={id} className={labelClassName || 'mb-2 block text-sm font-bold text-slate-700'}>{label}</label>{connect(children)}</div>;
}
