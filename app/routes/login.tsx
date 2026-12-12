import { EyeIcon, EyeOffIcon, LockIcon, UserIcon } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/toast';
import { SITE_APP_TITLE, SITE_LOGO_URL } from '@/constants';

export const handle = { name: '登录' };

const currentYear = new Date().getFullYear();

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function Page() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit = username.trim() !== '' && password.trim() !== '';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    toast.add({ title: '登录成功！', type: 'success' });
    const redirect = new URL(window.location.href).searchParams.get('redirect');
    navigate(redirect || '/', { replace: true });
  };

  return (
    <div className="relative flex min-h-dvh flex-col justify-between overflow-hidden px-6 py-7">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklch,var(--foreground)_5%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_5%,transparent)_1px,transparent_1px)] mask-[radial-gradient(ellipse_65%_55%_at_50%_0%,#000_25%,transparent_100%)] bg-size-[48px_48px]" />
      <div className="pointer-events-none absolute -top-28 left-1/2 h-64 w-144 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(108,108,234,0.11)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse,rgba(132,134,248,0.16)_0%,transparent_70%)]" />

      <div className="relative mx-auto flex w-full max-w-5xl items-center">
        <div className="flex items-center gap-2">
          <img src={SITE_LOGO_URL} alt={SITE_APP_TITLE} className="size-6" />
          <span className="font-[Georgia,'Times_New_Roman',serif] text-lg font-medium tracking-[-0.02em]">
            {SITE_APP_TITLE}
          </span>
        </div>
      </div>

      <div className="relative mx-auto my-auto flex w-full max-w-92 flex-col gap-5 py-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-xl font-semibold tracking-tight">登录 {SITE_APP_TITLE}</h1>
          <div className="text-sm text-muted-foreground">欢迎回来，请输入账号信息以继续</div>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card/90 p-6 shadow-sm backdrop-blur-xs">
          <form onSubmit={handleSubmit}>
            <FieldGroup className="gap-4">
              <Field className="gap-1.5">
                <FieldLabel htmlFor="username">用户名</FieldLabel>
                <InputGroup className="h-9">
                  <InputGroupAddon className="pl-2.5">
                    <UserIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="username"
                    type="text"
                    placeholder="请输入用户名"
                    autoComplete="username"
                    className="h-full"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </InputGroup>
              </Field>

              <Field className="gap-1.5">
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="password">密码</FieldLabel>
                  <button
                    type="button"
                    className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                  >
                    忘记密码？
                  </button>
                </div>
                <InputGroup className="h-9">
                  <InputGroupAddon className="pl-2.5">
                    <LockIcon />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="请输入密码"
                    autoComplete="current-password"
                    className="h-full"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <InputGroupAddon align="inline-end" className="pr-2">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label={showPassword ? '隐藏密码' : '显示密码'}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>

              <Field className="pt-1">
                <Button type="submit" size="lg" className="w-full" disabled={!canSubmit || loading}>
                  {loading && <Spinner />}
                  {loading ? '登录中…' : '登录'}
                </Button>
              </Field>

              <FieldSeparator className="-my-1 flex items-center text-xs **:data-[slot=field-separator-content]:bg-card">
                或
              </FieldSeparator>

              <Field>
                <Button variant="outline" type="button" size="lg" className="w-full">
                  <GoogleIcon />
                  使用 Google 登录
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </div>
      </div>

      <div className="relative text-center text-xs text-muted-foreground">
        © {currentYear} {SITE_APP_TITLE}
      </div>
    </div>
  );
}
