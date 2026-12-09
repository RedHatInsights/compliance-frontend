import HccSystemDetailsLink from 'PresentationalComponents/SystemDetailsLink/HccSystemDetailsLink';
import IopSystemDetailsLink from 'PresentationalComponents/SystemDetailsLink/IopSystemDetailsLink';
import { getAppConfig } from './appConfig';

export function getSystemDetailsLink() {
  return getAppConfig().envTarget === 'iop'
    ? IopSystemDetailsLink
    : HccSystemDetailsLink;
}
