import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';
export function Button({className,variant='outline',type='button',...props}:ComponentProps<'button'>&{variant?:'outline'|'primary'|'ghost'}){return <button type={type} className={cn('btn',`btn-${variant}`,className)} {...props}/>;}
