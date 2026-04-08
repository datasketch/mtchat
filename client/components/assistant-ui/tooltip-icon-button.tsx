/** @jsxRuntime automatic */
/** @jsxImportSource react */
/**
 * Copied from assistant-ui's default template:
 * https://github.com/assistant-ui/assistant-ui/blob/main/templates/default/components/assistant-ui/tooltip-icon-button.tsx
 *
 * Local edits:
 *   - Replaced `@radix-ui/react-slot`'s `Slottable` import path (no behavior change).
 *   - Rewrote `@/lib/utils` and `@/components/ui/*` imports as relative paths.
 *   - Removed Next.js `"use client"` directive.
 */

import { type ComponentPropsWithRef, forwardRef } from 'react';
import { Slottable } from '@radix-ui/react-slot';

import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip.tsx';
import { Button } from '../ui/button.tsx';
import { cn } from '../../lib/utils.ts';

export type TooltipIconButtonProps = ComponentPropsWithRef<typeof Button> & {
  tooltip: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
};

export const TooltipIconButton = forwardRef<
  HTMLButtonElement,
  TooltipIconButtonProps
>(({ children, tooltip, side = 'bottom', className, ...rest }, ref) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          {...rest}
          className={cn('aui-button-icon size-6 p-1', className)}
          ref={ref}
        >
          <Slottable>{children}</Slottable>
          <span className='aui-sr-only sr-only'>{tooltip}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side={side}>{tooltip}</TooltipContent>
    </Tooltip>
  );
});

TooltipIconButton.displayName = 'TooltipIconButton';
