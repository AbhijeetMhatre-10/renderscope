import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';
import Button from '../ui/Button';

export function ErrorState({
  title = "We couldn't analyze this website.",
  description = 'The target URL may be unreachable, rate-limited by PageSpeed Insights, or timed out.',
  errorDetails = '',
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'w-full max-w-lg mx-auto my-10 p-6 sm:p-8 rounded-lg border text-center space-y-5',
        className
      )}
      style={{
        borderColor: 'color-mix(in srgb, var(--error) 35%, transparent)',
        backgroundColor: 'color-mix(in srgb, var(--error) 7%, var(--surface))',
      }}
    >
      <div
        className="inline-flex items-center justify-center p-3 rounded-full text-status-error border"
        style={{
          borderColor: 'color-mix(in srgb, var(--error) 35%, transparent)',
          backgroundColor: 'color-mix(in srgb, var(--error) 14%, transparent)',
        }}
      >
        <AlertTriangle className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base font-semibold text-text-primary tracking-tight">
          {title}
        </h3>
        <p className="text-xs text-text-secondary leading-relaxed max-w-sm mx-auto">
          {description}
        </p>
      </div>

      {errorDetails && (
        <div
          className="p-3 bg-background rounded border text-left font-mono text-[11px] text-status-error overflow-x-auto"
          style={{ borderColor: 'color-mix(in srgb, var(--error) 30%, transparent)' }}
        >
          <code>&gt; {errorDetails}</code>
        </div>
      )}

      {onRetry && (
        <div className="pt-1">
          <Button
            variant="danger"
            size="md"
            onClick={onRetry}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export default ErrorState;
