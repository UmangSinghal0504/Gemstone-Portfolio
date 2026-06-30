'use client';

import type { ReactElement } from 'react';

import { Link, LogOutIcon, useConfig, useTranslation } from '@payloadcms/ui';
import { formatAdminURL } from 'payload/shared';

const baseClass = 'nav';

/** Labeled logout control — delegates to Payload's built-in /admin/logout route. */
export function LogoutButton({ tabIndex = 0 }: { tabIndex?: number }): ReactElement {
  const { t } = useTranslation();
  const { config } = useConfig();
  const {
    admin: {
      routes: { logout: logoutRoute },
    },
    routes: { admin: adminRoute },
  } = config;

  const label = t('authentication:logOut');
  const href = formatAdminURL({ adminRoute, path: logoutRoute });

  return (
    <Link
      aria-label={label}
      className={`${baseClass}__log-out ${baseClass}__log-out--labeled`}
      href={href}
      prefetch={false}
      tabIndex={tabIndex}
      title={label}
    >
      <LogOutIcon aria-hidden="true" />
      <span className={`${baseClass}__log-out-label`}>{label}</span>
    </Link>
  );
}

export default LogoutButton;
