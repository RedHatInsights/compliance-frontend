import React from 'react';
import PropTypes from 'prop-types';
import { IntlProvider } from 'react-intl';
import useChromeLocale from '@redhat-cloud-services/frontend-components/useChromeLocale';
const messages = {};

const I18nProvider = ({ children }) => {
  const currentLocale = useChromeLocale();

  return (
    <IntlProvider locale={currentLocale} defaultLocale="en" messages={messages}>
      {children}
    </IntlProvider>
  );
};

I18nProvider.propTypes = {
  children: PropTypes.node,
};

export default I18nProvider;
