import React, { useRef } from 'react';
import PropTypes from 'prop-types';
import { Provider } from 'react-redux';
import { init } from 'Store';
import Details from '../SmartComponents/SystemDetails/Details';
import { RBACProvider } from '@redhat-cloud-services/frontend-components/RBACProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AccessCheck } from '@project-kessel/react-kessel-access-check';
import useFeatureFlag from 'Utilities/hooks/unleash/useFeatureFlag';
import useUnleashFlagsReady from 'Utilities/hooks/unleash/useUnleashFlagsReady';
import { KESSEL_API_BASE_URL } from '@/constants';
import { CenteredSpinner, WithPermission } from 'PresentationalComponents';
import I18nProvider from 'Utilities/I18nProvider';
import { getAppConfig } from '@/config/appConfig';

const queryClient = new QueryClient();

const TAB_PERMISSIONS = ['compliance:system:read', 'compliance:report:read'];

const ComplianceDetails = (props) => {
  const store = useRef(init().getStore());
  const isKesselEnabled = useFeatureFlag('compliance.kessel_enabled');
  const flagsReady = useUnleashFlagsReady();
  const remediationsEnabled =
    props.remediationsEnabled !== false && getAppConfig().features.remediations
      ? true
      : false;

  if (!flagsReady) {
    return (
      <I18nProvider>
        <CenteredSpinner />
      </I18nProvider>
    );
  }

  const details = (
    <Provider store={store.current}>
      <WithPermission requiredPermissions={TAB_PERMISSIONS}>
        <Details {...props} remediationsEnabled={remediationsEnabled} />
      </WithPermission>
    </Provider>
  );

  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        {isKesselEnabled ? (
          <AccessCheck.Provider
            baseUrl={window.location.origin}
            apiPath={KESSEL_API_BASE_URL}
          >
            {details}
          </AccessCheck.Provider>
        ) : (
          <RBACProvider appName="compliance">{details}</RBACProvider>
        )}
      </QueryClientProvider>
    </I18nProvider>
  );
};

ComplianceDetails.propTypes = {
  remediationsEnabled: PropTypes.bool,
};

export default ComplianceDetails;
